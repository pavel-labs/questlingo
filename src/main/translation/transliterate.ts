import type { Language } from '../../shared';
import { matchCase } from './replace';

// The models sometimes leave a name in Latin letters, and a Russian voice cannot read it.
// Longer combinations go first.
const SOUNDS: [RegExp, string][] = [
  [/(?<=[^aeiouy'])e$/, ''],
  [/^e/, 'э'],
  [/ck/g, 'к'],
  [/ch/g, 'ч'],
  [/kh/g, 'х'],
  [/ph/g, 'ф'],
  [/sh/g, 'ш'],
  [/th/g, 'т'],
  [/zh/g, 'ж'],
  [/qu/g, 'кв'],
  [/e[ae]/g, 'и'],
  [/oo/g, 'у'],
  [/[ae]y/g, 'ей'],
  [/oy/g, 'ой'],
  [/ya/g, 'я'],
  [/yu/g, 'ю'],
  [/y(?=[eo])/g, 'й'],
  [/c(?=[eiy])/g, 'с'],
  [/j/g, 'дж'],
  [/x/g, 'кс'],
];

const LETTERS: Record<string, string> = {
  a: 'а',
  b: 'б',
  c: 'к',
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'х',
  i: 'и',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  q: 'к',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  w: 'в',
  y: 'и',
  z: 'з',
};

function transliterateWord(word: string, lang: Language) {
  const sounds = SOUNDS.reduce(
    (result, [pattern, sound]) => result.replace(pattern, sound),
    word.toLowerCase(),
  );
  const russian = sounds.replace(/[a-z]/g, (letter) => LETTERS[letter]);
  const result = lang === 'uk' ? russian.replace(/и/g, 'і').replace(/э/g, 'е') : russian;
  return matchCase(result, word);
}

const NAME = /(?<![\w'])(?:[A-Z]'(?=[A-Z][a-z]))?[A-Z]?[a-z]+(?:'?[A-Za-z]+)*(?!\w)/g;

// "XP", "II" and the placeholders of the glossary stay as they are
export function transliterateNames(translation: string, lang: Language): string {
  if (lang !== 'ru' && lang !== 'uk') return translation;
  return translation.replace(NAME, (name) =>
    name
      .split("'")
      .map((part) => transliterateWord(part, lang))
      .join("'"),
  );
}
