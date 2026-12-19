import type { Language } from '#shared/languages';
import { matchCase, replace, type Rule } from '../replace';
import {
  ADDED_WORDS,
  AMBIGUOUS_NOUNS,
  CORRECTIONS,
  EXCEPTIONS,
  LOCAL_AMBIGUOUS_NOUNS,
  LOCAL_NOUNS,
  LOCAL_PHRASES,
  NOUNS,
  PHRASES,
  type Correction,
} from './fantasyWords';

const NUMBERS = 'two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|\\d+';
const POSSESSIVES = 'my|your|his|her|its|our|their|whose';
const BEFORE_NOUNS = `a|an|the|this|some|any|no|each|every|another|one|${POSSESSIVES}|${NUMBERS}`;
const BEFORE_PLURALS = `these|those|more|many|few|several|of|for|with|need|needs|bring|collect|gather|buy|sell|${BEFORE_NOUNS}`;
const AFTER_NOUNS =
  'above|after|against|and|are|around|as|at|because|before|behind|below|beneath|between|beyond|but|by|can|could|for|from|had|has|have|here|if|in|inside|into|is|like|may|might|must|near|nearby|of|on|or|over|that|there|through|to|under|until|was|were|when|where|which|while|will|with|without|would';

// "the secrets they keep", "my people mount their horses", "the brave folk keep howling"
const NOT_ADJECTIVES =
  'and|as|but|can|could|did|do|does|folk|he|i|if|it|may|men|might|must|never|not|of|or|people|shall|she|should|that|they|to|we|when|which|who|will|women|would|you';
const OBJECTS = `him|me|them|us|you|watch|\\w+ing|${BEFORE_NOUNS}`;
const ADJECTIVE = `(?!(?:${NOT_ADJECTIVES})\\b)(?:[a-z-]*(?:[^s\\W]|[su]s)|[a-z]+'s) `;

// hag → hags, witch → witches, fairy → fairies, wolf → wolves
function makePlural(word: string) {
  if (word.includes(' of ')) return word.replace(' of ', 's of ');
  if (word.endsWith('man')) return word.replace(/man$/, 'men');
  if (/(?:lf|ief)$/.test(word)) return word.replace(/f$/, 'ves');
  if (/[^aeiou]y$/.test(word)) return word.replace(/y$/, 'ies');
  return /(?:[sx]|[cs]h)$/.test(word) ? `${word}es` : `${word}s`;
}

function getNounRules([noun, replacement]: [string, string]): Rule[] {
  return [
    [new RegExp(`(?<![\\w-])${makePlural(noun)}(?![\\w-])`, 'gi'), makePlural(replacement)],
    [new RegExp(`(?<![\\w-])${noun}(?![\\w-])`, 'gi'), replacement],
  ];
}

function getAmbiguousNounRules([noun, replacement]: [string, string]): Rule[] {
  const after = (words: string) => `(?<=\\b(?:${words}) )`;
  const afterAdjectives = (words: string) => `(?<=\\b(?:${words}) (?:${ADJECTIVE}){1,2})`;
  const beforeOthers = `(?=$|[^\\w\\s-]| (?:${AFTER_NOUNS})\\b)`;
  const notBeforeObject = `(?![\\w-]| (?:${OBJECTS})\\b)`;

  const plural = makePlural(noun);
  const plurals = `${after(BEFORE_PLURALS)}${plural}(?![\\w-])|${afterAdjectives(BEFORE_PLURALS)}${plural}${beforeOthers}`;
  const nouns = `${after(BEFORE_NOUNS)}${noun}(?![\\w-])|${afterAdjectives(`that|${BEFORE_NOUNS}`)}${noun}${notBeforeObject}`;
  return [
    [new RegExp(plurals, 'gi'), makePlural(replacement)],
    [new RegExp(nouns, 'gi'), replacement],
  ];
}

// "The Foaming Flask" is a name, so it should stay as it is
function replaceNoun(text: string, [pattern, replacement]: Rule) {
  return text.replace(pattern, (found, offset: number) => {
    const isName = /^[A-Z]/.test(found) && /\S [A-Z][\w'-]+ $/.test(text.slice(0, offset));
    return isName ? found : matchCase(replacement, found);
  });
}

interface NounRules {
  exception?: RegExp;
  rules: Rule[];
}

function createNounRules(lang: Language): NounRules[] {
  const nouns = Object.entries({ ...NOUNS, ...LOCAL_NOUNS[lang] });
  const ambiguousNouns = Object.entries({ ...AMBIGUOUS_NOUNS, ...LOCAL_AMBIGUOUS_NOUNS[lang] });
  return [
    ...nouns.map((entry) => ({ exception: EXCEPTIONS[entry[0]], rules: getNounRules(entry) })),
    ...ambiguousNouns.map((entry) => ({
      exception: EXCEPTIONS[entry[0]],
      rules: getAmbiguousNounRules(entry),
    })),
  ];
}

function getCorrectionRules([, wrong, right]: Correction): Rule[] {
  const rightForms = right.split(' ');
  return wrong
    .split(' ')
    .map((form, index) => [
      new RegExp(`(?<!\\p{L})${form.replace('*', '(\\p{L}*)')}(?!\\p{L})`, 'giu'),
      rightForms[index].replace('*', '$1').replace('_', ' '),
    ]);
}

const nounRules = new Map<Language, NounRules[]>();

export function replaceFantasyWords(text: string, lang: Language): string {
  const rules = nounRules.get(lang) ?? createNounRules(lang);
  nounRules.set(lang, rules);

  const withPhrases = [...PHRASES, ...(LOCAL_PHRASES[lang] ?? [])].reduce(replace, text);
  return rules
    .filter(({ exception }) => !exception?.test(withPhrases))
    .flatMap((noun) => noun.rules)
    .reduce(replaceNoun, withPhrases);
}

// Needs the original text to know which words were there
export function correctFantasyWords(translation: string, text: string, lang: Language): string {
  const added = Object.entries(ADDED_WORDS[lang] ?? {})
    .filter(
      ([noun]) => new RegExp(`\\b${noun}`, 'i').test(text) && !/treasure|royal|wooden/i.test(text),
    )
    .map(([, words]): Rule => [words, '']);
  const corrections = (CORRECTIONS[lang] ?? [])
    .filter(([english]) => english.test(text))
    .flatMap(getCorrectionRules);

  return matchCase([...added, ...corrections].reduce(replace, translation), translation);
}
