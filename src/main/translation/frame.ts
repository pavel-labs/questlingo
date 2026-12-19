import type { Language } from '../../shared';
import type { Gender } from '../../voices';
import { capitalize } from './replace';

// A lone sentence does not tell who speaks to whom, so the models mix formal and informal forms
// and take every speaker for a man. Direct speech between two people leaves no doubts:
// Anna said: "Bob, I was waiting for you." → Анна сказала: «Боб, я ждала тебя».

export interface People {
  speaker: Gender;
  listener: Gender;
}

type IsWord = (word: string) => boolean;

const SPEAKERS = { male: { name: 'Ben', their: 'his' }, female: { name: 'Anna', their: 'her' } };
const LISTENERS = {
  male: { name: 'Bob', child: 'son' },
  female: { name: 'Emma', child: 'daughter' },
};

const LISTENER_NAME = /(?<!\p{L})(?:b[oóáa]b|боб|emm|эмм|емм)\p{L}{0,2}(?!\p{L})/iu;
const ADDRESS = new RegExp(`^([¡¿]?)${LISTENER_NAME.source}\\s*[,.!:–—-]*\\s*`, 'iu');
const SPEECH = /^(?:[^"«„“]{2,60}?[:,]\s*)?["«„“]\s*(.+?)\s*["»“”]?([.!?…]*)$/su;
// Less than this part of the original length means that something was lost
const MIN_LENGTH = 0.4;

const JOINT = ' - ';
const MAX_JOINED_LENGTH = 250;

const FORMAL: Partial<Record<Language, RegExp>> = {
  ru: /(?<!\p{L})(?:вы|вас|вам|вами|ваш\p{L}*)(?!\p{L})|(?<!защ|св|эл)(?:[аеиоуыюя]й|[^аеиоуыэюя]и|ь)те(?:сь)?(?!\p{L})/iu,
  uk: /(?<!\p{L})(?:ви|вас|вам|вами|ваш\p{L}*)(?!\p{L})|(?:іть|йте|ьте)(?:ся)?(?!\p{L})/iu,
  pl: /(?<!\p{L})(?:pana?|panu|panem|pani[ąe]?|proszę)(?!\p{L})/iu,
  cs: /(?<!\p{L})(?:vy|vás|vám|vámi|váš|vaš\p{L}*)(?!\p{L})|\p{L}[eiuí]te(?!\p{L})/iu,
  de: /(?<=\p{L},? )(?:Sie|Ihnen|Ihr(?:e[mnrs]?)?)(?!\p{L})/u,
  es: /(?<!\p{L})usted(?!\p{L})/iu,
  fr: /(?<!\p{L})(?:vous|votre|vos)(?!\p{L})|(?<!ch|ass|n|r)ez(?!\p{L})/iu,
};
const MANY_LISTENERS =
  /\b(?:all|both|two|three) of you\b|\byou (?:all|both|two|three|fools|people)\b|\b(?:everyone|friends|gentlemen|lads|men)[,!.]/i;

const COMMANDS =
  /^(?:ask|bring|collect|defeat|deliver|destroy|enter|escort|explore|find|follow|give|go|help|kill|leave|meet|return|save|search|see|slay|speak|take|talk|tell|travel|use|visit)\b/i;

const COMMON_WORDS =
  /^(?:a|after|all|an|and|are|as|at|before|but|by|can|did|do|every|for|from|has|have|he|her|here|his|how|if|in|is|it|my|no|not|now|on|once|only|our|she|so|some|that|the|their|then|there|these|they|this|those|to|until|we|what|when|where|while|who|why|will|with|yes|you|your)\b/i;

// "Kill him?" is not a command
const SHORT_QUESTION = /^\w+ (?:her|him|it|me|that|them|this|us)\?$/i;

// "The Wolves of Antonica", but not "Return to Mira"
function isTitle(text: string) {
  const isCapitalized = text.split(' ').every((word) => !/^[a-z]/.test(word) || word.length < 4);
  return isCapitalized && !COMMANDS.test(text);
}

// "I", "Thexian" and "Captain Aldric" keep the capital letter, "Tell Captain Aldric" does not
function decapitalize(sentence: string, isWord: IsWord) {
  const [first] = sentence.match(/^[a-z']+/i) ?? [''];
  const isTitle =
    /^[A-Z][\w']* [A-Z]/.test(sentence) && !COMMANDS.test(sentence) && !COMMON_WORDS.test(sentence);
  const keepsCase = isTitle || /^I\b/.test(sentence) || !isWord(first.toLowerCase());
  return keepsCase ? sentence : sentence[0].toLowerCase() + sentence.slice(1);
}

// Things have genders in most languages, so "keep it safe" depends on what was said before.
// Returns null when the previous sentence would not help.
export function addContext(sentence: string, previous: string, isWord: IsWord): string | null {
  const canJoin =
    /\b(?:it|its|itself|they|them|their)\b/i.test(sentence) &&
    /[a-z][.!]$/i.test(previous) &&
    previous.length + sentence.length <= MAX_JOINED_LENGTH &&
    !`${previous}${sentence}`.includes(JOINT);
  return canJoin ? previous.slice(0, -1) + JOINT + decapitalize(sentence, isWord) : null;
}

export function removeContext(translation: string): string | null {
  const parts = translation.split(/ [-–—] /);
  return parts.length === 2 ? capitalize(parts[1]) : null;
}

// Most sentences need only the first frame, the others make the listener even closer
export function getFrames(
  sentence: string,
  { speaker, listener }: People,
  isWord: IsWord,
): string[] {
  const isSuitable =
    /\w[.!?…]+$/.test(sentence) &&
    !sentence.includes('"') &&
    !isTitle(sentence) &&
    !SHORT_QUESTION.test(sentence) &&
    !LISTENER_NAME.test(sentence);
  if (!isSuitable) return [];

  // Nobody should affect the endings without being mentioned
  const hasSpeaker = /\bI\b/.test(sentence);
  const hasListener = /\byou\b/i.test(sentence) || !hasSpeaker;
  const { name, their } = SPEAKERS[hasSpeaker ? speaker : listener];
  const { name: listenerName, child } = LISTENERS[hasListener ? listener : speaker];

  const speech = `${listenerName}, ${decapitalize(sentence, isWord)}`;
  const frames = [`${name} said: "${speech}"`, `${name} said to ${their} ${child}: "${speech}"`];
  return hasSpeaker && speaker === 'female' ? frames : [...frames, speech];
}

export function removeFrame(translation: string, sentence: string): string | null {
  const [, speech = translation, end = ''] = translation.match(SPEECH) ?? [];
  if (!ADDRESS.test(speech) && speech === translation) return null;

  const text = speech.replace(ADDRESS, '$1').replace(/\s*["»“”]$/, '');
  const isBroken =
    /["«»„“”]/.test(text) || LISTENER_NAME.test(text) || text.length < sentence.length * MIN_LENGTH;
  if (isBroken) return null;

  const hasEnd = /[.!?…]$/.test(text);
  return capitalize(hasEnd ? text : text + (end || (sentence.match(/[.!?…]+$/)?.[0] ?? '')));
}

export function isFormal(translation: string, sentence: string, lang: Language): boolean {
  return !!FORMAL[lang]?.test(translation) && !MANY_LISTENERS.test(sentence);
}
