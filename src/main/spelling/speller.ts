import type { Dictionary } from './dictionary';

// Letters that look alike to Tesseract: what it reads > what was written
const LIKELY_MISTAKES =
  'rn>m m>rn cl>d vv>w n>ri u>ti h>li u>ii ii>u n>ii i>l l>i c>e e>c a>o o>a ny>my q>g 0>o 0>d 1>l 1>i |>l |>i !>l !>i 5>s 6>b 8>b 9>g 90>go';
const POSSIBLE_MISTAKES =
  'c>t t>c f>t t>f r>t t>r c>o e>o o>e n>u u>n n>h h>n h>b b>h v>y y>v u>v v>u u>w w>u uw>u a>s s>a a>e e>a o>d q>d d>th l>t t>l i>t t>i j>i i>j ee>ie k>h s>g bl>m';
const THIN_LETTERS = ['e', 'i', 'l', 'r', 't'];

const LIKELY_COST = 3;
const POSSIBLE_COST = 5;
const LOST_LETTER_COST = 6;
// A mistake that was already found several times in the same text
const HABIT_COST = 1;
const MIN_HABIT_REPEATS = 3;

const UNKNOWN_CHANCE = -25;
const MIN_COUNT = 100_000;
const MIN_GAIN = 3;

const getMistakes = (list: string, cost: number) =>
  list.split(' ').map((mistake) => {
    const [read, written] = mistake.split('>');
    return { mistake, read, written, cost };
  });
const MISTAKES = [
  ...getMistakes(LIKELY_MISTAKES, LIKELY_COST),
  ...getMistakes(POSSIBLE_MISTAKES, POSSIBLE_COST),
];

// "goeth", "sayest"
const OLD_ENDING = /(?<=..)(?:e?th|e?st)$/;

// "1 gold" and "level 1 quest", but not "1 think"
const UNITS =
  /^(?:coins?|copper|days?|dose|gold|hours?|minutes?|more|of|other|person|piece|platinum|players?|points?|quest|seconds?|silver|tokens?|week|x|xp)$/;
const NUMBERED =
  /^(?:act|chapter|day|floor|lesson|level|no|number|page|part|phase|rank|room|step|tier|volume)$/i;

interface Token {
  before: string;
  word: string;
  after: string;
}

interface Context {
  previous: string;
  next: string;
}

interface Candidate {
  word: string;
  cost: number;
  mistakes: string[];
}

function parseToken(chunk: string): Token {
  const [, before, word, after] = chunk.match(/^([("'“‘«*]*)(.*?)([)"'”’».,!?;:…*]*)$/s)!;
  return { before, word, after };
}

// "1 can", "|'ll", "[ have"
function fixPronoun({ word }: Token, previous?: Token, next?: Token) {
  if (/^[1|lT[\]!]'(?:m|ll|ve|d)$/.test(word)) return `I${word.slice(1)}`;
  if (word === '|') return 'I';

  const looksLikePronoun = /^(?:[1l[\]!T]|[Ll]l)$/.test(word);
  const isBeforeWord = next && /^[a-z][a-z']*$/.test(next.word);
  if (!looksLikePronoun || !isBeforeWord) return word;

  const isNumber = word === '1' && (UNITS.test(next.word) || NUMBERED.test(previous?.word ?? ''));
  return isNumber ? word : 'I';
}

// All the words that could have been written instead of this one
function getCandidates({ word, cost, mistakes }: Candidate, habits: Set<string>): Candidate[] {
  const candidates: Candidate[] = [];
  for (const { mistake, read, written, cost: mistakeCost } of MISTAKES) {
    for (let i = word.indexOf(read); i >= 0; i = word.indexOf(read, i + 1)) {
      candidates.push({
        word: word.slice(0, i) + written + word.slice(i + read.length),
        cost: cost + (habits.has(mistake) ? HABIT_COST : mistakeCost),
        mistakes: [...mistakes, mistake],
      });
    }
  }
  for (let i = 0; i <= word.length; i++) {
    for (const letter of THIN_LETTERS) {
      candidates.push({
        word: word.slice(0, i) + letter + word.slice(i),
        cost: cost + LOST_LETTER_COST,
        mistakes: [...mistakes, 'lost letter'],
      });
    }
  }
  return candidates;
}

// Corrects recognized text with the help of a dictionary
export class Speller {
  constructor(
    private dictionary: Dictionary,
    private protectedWords: Set<string>,
  ) {}

  // Returns the same number of lines
  fixLines(lines: string[]): string[] {
    const tokenLines = lines.map((line) =>
      line
        .replace(/(?<=[a-z][.!?;:,])(?=[A-Z])/g, ' ')
        .split(' ')
        .flatMap((chunk) => this.splitMerged(parseToken(chunk))),
    );
    const tokens = tokenLines.flat();
    tokens.forEach((token, i) => {
      token.word = fixPronoun(token, tokens[i - 1], tokens[i + 1]);
    });

    // The whole text has the same font, so the same letters are confused again and again
    const mistakes = this.fixTokens(tokens, new Set());
    const habits = mistakes.filter(
      (mistake) => mistakes.filter((item) => item === mistake).length >= MIN_HABIT_REPEATS,
    );
    if (habits.length > 0) this.fixTokens(tokens, new Set(habits));

    return tokenLines.map((line) =>
      line.map(({ before, word, after }) => before + word + after).join(' '),
    );
  }

  // Share of the words that exist
  getQuality(lines: string[]): number {
    const tokens = lines.flatMap((line) => line.split(' ').map(parseToken));
    const known = tokens.filter(
      ({ word }) =>
        /^(?:[ai]|\d+)$/i.test(word) || (word.length > 1 && this.isKnown(word.toLowerCase())),
    );
    return known.length / Math.max(1, tokens.length);
  }

  private isKnown(word: string) {
    return this.dictionary.has(word) || this.dictionary.has(word.replace(OLD_ENDING, ''));
  }

  // "onthe" → "on the"
  private splitMerged(token: Token): Token[] {
    const { before, word, after } = token;
    // "needin'" is not "need in"
    const canSplit = /^[a-z]{4,}$/.test(word) && !after.startsWith("'");
    if (!canSplit || this.isKnown(word)) return [token];

    for (let i = word[0] === 'a' ? 1 : 2; i <= word.length - 2; i++) {
      const start = word.slice(0, i);
      const end = word.slice(i);
      if (this.dictionary.hasPair(start, end)) {
        return [
          { before, word: start, after: '' },
          { before: '', word: end, after },
        ];
      }
    }
    return [token];
  }

  // Returns the mistakes that were found
  private fixTokens(tokens: Token[], habits: Set<string>): string[] {
    return tokens.flatMap((token, i) => {
      const previous: Token | undefined = tokens[i - 1];
      const next: Token | undefined = tokens[i + 1];
      // Names are not in the dictionary, so words with a capital letter stay as they are
      const isName = /^[A-Z]/.test(token.word);
      const isHyphenated = token.word.endsWith('-') || previous?.word.endsWith('-');
      if (isName || isHyphenated) return [];

      const better = this.findBetter(token.word, habits, {
        previous: !previous || previous.after ? '' : previous.word.toLowerCase(),
        next: !next || token.after ? '' : next.word.toLowerCase(),
      });
      if (!better) return [];
      token.word = better.word;
      return better.mistakes;
    });
  }

  private findBetter(word: string, habits: Set<string>, context: Context) {
    const isReadable = /^[a-z0-9|!']{2,}$/.test(word) && /[a-z]/.test(word);
    const isProtected = this.protectedWords.has(word) || this.protectedWords.has(`'${word}`);
    const isKnown = this.isKnown(word);
    if (!isReadable || isProtected || (isKnown && habits.size === 0)) return null;

    const isGood = (candidate: Candidate) =>
      this.dictionary.has(candidate.word) &&
      this.dictionary.getCount(candidate.word) >= MIN_COUNT &&
      (!isKnown || this.isExpected(candidate, word, habits, context));

    const original: Candidate = { word, cost: 0, mistakes: [] };
    const similar = getCandidates(original, habits);
    let candidates = similar.filter(isGood);
    if (!isKnown && candidates.length === 0) {
      candidates = similar.flatMap((item) => getCandidates(item, habits)).filter(isGood);
    }

    const scores = new Map(candidates.map((item) => [item, this.getScore(item, context)]));
    const [best] = candidates.toSorted((a, b) => scores.get(b)! - scores.get(a)!);
    return best && scores.get(best)! > this.getScore(original, context) + MIN_GAIN ? best : null;
  }

  // Another real word is better only if the same mistake was already found in other words
  private isExpected(
    { word, mistakes }: Candidate,
    original: string,
    habits: Set<string>,
    { previous, next }: Context,
  ) {
    const { dictionary } = this;
    const isInPair = (item: string) =>
      dictionary.hasPair(previous, item) || dictionary.hasPair(item, next);
    return habits.has(mistakes[0]) && isInPair(word) && !isInPair(original);
  }

  private getScore({ word, cost }: Candidate, { previous, next }: Context) {
    const { dictionary } = this;
    const chance = dictionary.has(word) ? dictionary.getChance(word, previous) : UNKNOWN_CHANCE;
    return chance + (next ? dictionary.getChance(next, word) : 0) - cost;
  }
}
