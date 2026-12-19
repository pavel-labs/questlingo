import { matchCase } from '../replace';

// Pirates, dwarves, ogres and nobles of old speak in ways the translation models were never
// taught, so their lines are turned into plain modern English first

type DialectRule = [RegExp, string | ((match: string, ...groups: string[]) => string)];

export const DIALECT_WORDS: Record<string, string> = {
  // careless speech
  "'em": 'them',
  "'fore": 'before',
  "'bout": 'about',
  "'cause": 'because',
  "'cept": 'except',
  "'neath": 'beneath',
  "'nother": 'another',
  "'nuff": 'enough',
  "'round": 'around',
  "'til": 'until',
  "'till": 'until',
  "an'": 'and',
  "c'mon": 'come on',
  "ev'ry": 'every',
  "g'day": 'good day',
  "jus'": 'just',
  "li'l": 'little',
  "m'lady": 'my lady',
  "m'lord": 'my lord',
  "ol'": 'old',
  "s'pose": 'suppose',
  "th'": 'the',
  "wi'": 'with',
  "y'all": 'you all',
  betcha: 'I bet you',
  coulda: 'could have',
  cuz: 'because',
  dunno: "don't know",
  fella: 'fellow',
  gimme: 'give me',
  gonna: 'going to',
  gotcha: 'I understand',
  gotta: 'have to',
  hafta: 'have to',
  innit: "isn't it",
  kinda: 'kind of',
  lemme: 'let me',
  lotta: 'lot of',
  mighta: 'might have',
  musta: 'must have',
  nothin: 'nothing',
  nuthin: 'nothing',
  nuttin: 'nothing',
  oughta: 'ought to',
  outta: 'out of',
  shoulda: 'should have',
  somethin: 'something',
  sorta: 'sort of',
  wanna: 'want to',
  whatcha: 'what are you',
  wot: 'what',
  woulda: 'would have',
  yeah: 'yes',
  yep: 'yes',
  yup: 'yes',
  // you and yours
  ya: 'you',
  ye: 'you',
  yeh: 'you',
  yer: 'your',
  yerself: 'yourself',
  yers: 'yours',
  youse: 'you',
  "ya'll": 'you will',
  "ya're": 'you are',
  "ya've": 'you have',
  "ye'd": 'you would',
  "ye'll": 'you will',
  "ye're": 'you are',
  "ye've": 'you have',
  meself: 'myself',
  hisself: 'himself',
  theirselves: 'themselves',
  // dwarves and other northerners
  "o'": 'of',
  "tha's": "that's",
  ach: 'oh',
  aboot: 'about',
  auld: 'old',
  aye: 'yes',
  bairn: 'child',
  bairns: 'children',
  bonnie: 'beautiful',
  bonny: 'beautiful',
  cannae: 'cannot',
  couldnae: 'could not',
  didnae: 'did not',
  dinnae: 'do not',
  doesnae: 'does not',
  doon: 'down',
  fer: 'for',
  frae: 'from',
  git: 'get',
  havenae: 'have not',
  isnae: 'is not',
  ken: 'know',
  laddie: 'lad',
  lassie: 'girl',
  lass: 'girl',
  nae: 'no',
  nowt: 'nothing',
  och: 'oh',
  owt: 'anything',
  shouldnae: 'should not',
  summat: 'something',
  tae: 'to',
  wasnae: 'was not',
  wee: 'little',
  willnae: 'will not',
  wouldnae: 'would not',
  // trolls
  da: 'the',
  dat: 'that',
  dem: 'them',
  dere: 'there',
  dese: 'these',
  dey: 'they',
  dis: 'this',
  mah: 'my',
  mon: 'friend',
  ting: 'thing',
  tings: 'things',
  wit: 'with',
  // pirates
  ahoy: 'hello',
  avast: 'stop',
  matey: 'friend',
  mateys: 'friends',
  // old books
  "'tis": "it's",
  "'twas": 'it was',
  "'twere": 'it were',
  "'twill": 'it will',
  "'twould": 'it would',
  "e'en": 'even',
  "e'er": 'ever',
  "ne'er": 'never',
  "o'er": 'over',
  aught: 'anything',
  betwixt: 'between',
  canst: 'can',
  couldst: 'could',
  didst: 'did',
  dost: 'do',
  doth: 'does',
  ere: 'before',
  forsooth: 'indeed',
  hadst: 'had',
  hast: 'have',
  hath: 'has',
  hither: 'here',
  mayhap: 'perhaps',
  mayst: 'may',
  methinks: 'I think',
  naught: 'nothing',
  nay: 'no',
  nigh: 'near',
  oft: 'often',
  perchance: 'perhaps',
  prithee: 'please',
  saith: 'says',
  shalt: 'shall',
  shouldst: 'should',
  thee: 'you',
  thine: 'your',
  thither: 'there',
  thou: 'you',
  thy: 'your',
  thyself: 'yourself',
  verily: 'truly',
  wast: 'were',
  whence: 'from where',
  wherefore: 'why',
  whither: 'where',
  wilt: 'will',
  wouldst: 'would',
  yea: 'yes',
  yon: 'that',
  yonder: 'over there',
};

// These are ordinary words too, so they are replaced only next to other dialect words
const AMBIGUOUS = new Set(['da', 'dem', 'dis', 'ere', 'git', 'ken', 'mon', 'wilt', 'wit', 'ya']);

const DROPPED_H =
  /(?<![\w'])'(a|e|i|o|u)(?=(?:|lf|nd|nds|ppen|ppened|rd|s|ve|d|ad|ar|ard|ll|lp|r|re|m|s|ld|me|rse|use|w|ndred|nt|rry)\b)/gi;

// Words that end with -in and may be followed by a closing quote
const NOT_PARTICIPLES =
  'again|assassin|basin|bargain|begin|cabin|captain|certain|chieftain|coin|dolphin|fountain|goblin|mountain|paladin|rain|ruin|villain|virgin|within';
const DROPPED_G = new RegExp(`\\b(?!(?:${NOT_PARTICIPLES})')(\\w+[aeiouy]\\w*in)'(?!\\w)`, 'gi');

// After these verbs "me" and "them" may stand before a noun in plain English: "bring me ale"
const GIVING_VERBS =
  'allow|bring|brought|call|cook|fetch|find|follow|forgive|found|gave|get|give|got|grant|hand|help|keep|leave|left|lend|let|made|make|offer|owe|paid|pay|promise|save|see|sell|send|sent|serve|show|spare|teach|tell|think|throw|told|trust|wish';
const NOT_NOUNS =
  'a|about|again|alone|always|and|as|at|away|back|because|before|but|by|down|for|from|go|here|how|if|in|into|is|know|like|now|of|off|on|once|or|out|over|right|see|so|some|than|that|the|then|there|this|to|too|until|up|was|what|when|where|while|who|why|will|with|you|your';
// ...but nobody asks to "find me axe"
const BELONGINGS =
  'axe|beard|belly|boat|boots|brother|captain|clan|crew|daughter|dog|eye|eyes|father|forge|hammer|hand|hands|hat|head|heart|home|horse|house|kin|lads|leg|map|mate|mates|mother|name|parrot|pipe|purse|ring|shield|ship|shop|sister|son|sword|tools|wife';

const MODALS = 'can|could|if|lest|let|may|might|must|shall|should|will|would';

const restoreE = (stem: string) => (/[^aeiou][aeiou][^aeiouwxy]$/.test(stem) ? `${stem}e` : stem);

const OLD_VERBS: DialectRule[] = [
  [/\bart thou\b/gi, 'are you'],
  [/\bthou art\b/gi, 'you are'],
  // knowest thou, thou knowest
  [/\b([a-z]{3,})est thou\b/gi, (match, stem) => matchCase(`do you ${stem.toLowerCase()}`, match)],
  [/\bthou ([a-z]{3,})est\b/gi, (_match, stem) => `you ${restoreE(stem)}`],
  // runneth, maketh, speaketh
  [/\b([a-z]+)([bdgmnpt])\2eth\b/g, '$1$2s'],
  [
    /\b(?!(?:beneath|breath|death|heath|teeth|wreath)\b)([a-z]+[^i\W])eth\b/g,
    (_match, stem) => `${restoreE(stem)}s`,
  ],
];

const OGRE_SPEECH: DialectRule[] = [
  [/\bMe (?:no|not) /g, 'I do not '],
  [
    /\bMe (?=(?:angry|big|busy|happy|hungry|hurt|lost|sad|scared|smart|sorry|strong|tired)\b)/g,
    'I am ',
  ],
  [/\bMe (?=[a-z])/g, 'I '],
];

// Broken grammar that is left after the words are replaced
const GRAMMAR: DialectRule[] = [
  [
    new RegExp(
      `(^|[.!?] |(?<!\\b(?:${GIVING_VERBS})) )them (?=(?:[a-z]+ )?(?!always|across|this|his|is|was|has|as|us)[a-z]{2,}s\\b)`,
      'gi',
    ),
    (match, start) => `${start}${matchCase('those', match)} `,
  ],
  [new RegExp(`(?<!\\b(?:${GIVING_VERBS}) )\\bme (?=(?!(?:${NOT_NOUNS})\\b)[a-z])`, 'gi'), 'my '],
  [new RegExp(`\\bme (?=(?:best |dear |good |old |own |poor )*(?:${BELONGINGS})\\b)`, 'gi'), 'my '],
  [/\byou best\b/gi, 'you should'],
  [/\byour (?=\w+ing\b)(?!(?:blessing|clothing|king|offering|ring|training|wing)\b)/gi, 'you are '],
  [/\bthere be (?=\w+s\b)/gi, 'there are '],
  [/\bain't got\b/gi, "don't have"],
  [/\b(I) ain't\b/gi, '$1 am not'],
  [/\b(you|we|they|these|those) ain't\b/gi, '$1 are not'],
  [/\bain't\b/gi, 'is not'],
  [/\b(he|she|it|that) don't\b/gi, "$1 doesn't"],
  [/\b(you|we|they) was\b/gi, '$1 were'],
  [/\b(I) be\b/gi, '$1 am'],
  [new RegExp(`(?<!\\b(?:${MODALS}) )\\b(you|we|they|these|those) be\\b`, 'gi'), '$1 are'],
  [
    new RegExp(
      `(?<!\\b(?:${MODALS}) )\\b(he|she|it|this|that|there|here|what|who|where) be\\b`,
      'gi',
    ),
    '$1 is',
  ],
  // the sea be rough, the spirits be angry
  [/(^|[,;] |\b(?:and|but|because) )((?:the|my|your|his|her|our|their) \w+s) be\b/gi, '$1$2 are'],
  [/(^|[,;] |\b(?:and|but|because) )((?:the|my|your|his|her|our|their) \w+) be\b/gi, '$1$2 is'],
  [/(n't\b[^.,;!?]*?)\bnothing\b/gi, '$1anything'],
  [/(n't\b[^.,;!?]*?)\bnobody\b/gi, '$1anybody'],
  [/(n't\b[^.,;!?]*?)\bno (?!one|longer|more)/gi, '$1any '],
];

function getTokens(text: string) {
  return text.match(/(?<![\w'])'?[a-z]+(?:'[a-z]+)*'?(?!\w)/gi) ?? [];
}

function findWord(token: string, isDialect: boolean) {
  // an apostrophe may be a part of the word or a quote next to it
  const variants = [token, token.replace(/'$/, ''), token.replace(/^'/, '')];
  return variants.find((variant) => {
    const word = variant.toLowerCase();
    return Object.hasOwn(DIALECT_WORDS, word) && (isDialect || !AMBIGUOUS.has(word));
  });
}

function replaceWords(text: string) {
  return text.replace(/(?<![\w'])'?[a-z]+(?:'[a-z]+)*'?(?!\w)/gi, (token) => {
    const word = findWord(token, true);
    return word ? token.replace(word, matchCase(DIALECT_WORDS[word.toLowerCase()], word)) : token;
  });
}

// "W-what? Nooo, ssstranger!"
function removeStutter(text: string) {
  return text
    .replace(/\b([a-z]{1,2})-(?:\1-)*(\1)/gi, (_match, first, last) => matchCase(last, first))
    .replace(/([a-z])\1{2,}/gi, '$1')
    .replace(/\b(?:ha){3,}\b/gi, (match) => matchCase('haha', match))
    .replace(/\bhe he\b(?=[,.!?])/gi, (match) => matchCase('heh heh', match));
}

function applyRules(text: string, rules: DialectRule[]) {
  return rules.reduce(
    (result, [pattern, replacement]) => result.replace(pattern, replacement as string),
    text,
  );
}

export function toModernEnglish(text: string): string {
  let result = removeStutter(text.replace(/[’‘`]/g, "'"))
    .replace(/^(?:Y?A+r+g?h?|Harr)[,!.]+ (?=\w)/i, '')
    .trim();

  result = applyRules(result, OLD_VERBS);
  if (/(?:^|[.!?] )Me [a-z]/.test(result)) result = applyRules(result, OGRE_SPEECH);

  const isDialect =
    getTokens(result).some((token) => findWord(token, false)) ||
    result.search(DROPPED_H) >= 0 ||
    result.search(DROPPED_G) >= 0 ||
    /\bain't\b|^them \w+s\b|\bwhere(?:'s| is) me\b|(?<!\blet )\bthere be\b/i.test(result);

  if (isDialect) {
    result = result
      .replace(DROPPED_H, (_match, letter) => matchCase(`h${letter.toLowerCase()}`, letter))
      .replace(DROPPED_G, '$1g');
    result = applyRules(replaceWords(result), GRAMMAR).replace(/\bI I\b/g, 'I');
  }
  return matchCase(result, text);
}
