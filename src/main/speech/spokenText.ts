import type { Language } from '../../shared';
import { restoreYo } from './russian';

// "3/10" is "3 of 10"
const OF: Record<Language, string> = {
  cs: 'z',
  de: 'von',
  es: 'de',
  fr: 'sur',
  pl: 'z',
  ru: 'из',
  uk: 'з',
};

const ROMAN_DIGITS: Record<string, number> = { I: 1, V: 5, X: 10 };

function parseRomanNumber(number: string) {
  const digits = [...number].map((letter) => ROMAN_DIGITS[letter]);
  return digits.reduce(
    (sum, digit, i) => (digit < (digits[i + 1] ?? 0) ? sum - digit : sum + digit),
    0,
  );
}

// The engine reads some signs aloud: "slash", "asterisk" and even "open quotes"
export function getSpokenText(text: string, lang: Language): string {
  const result = text
    .replace(/(\d+)\s?\/\s?(\d+)/g, `$1 ${OF[lang]} $2`)
    .replace(/(?<=\d)[ \u00a0,](?=\d{3}(?!\d))/g, '')
    .replace(/(?<![\p{L}'’])[IVX]{2,}(?!\p{L})/gu, (number) => `${parseRomanNumber(number)}`)
    .replace(/["«»„“”_~#<>[\]{}]/g, '')
    // "*sighs* I see"
    .replace(/\*([^*]+)\*(?=\s*\p{Lu})/gu, '$1.')
    .replaceAll('*', '')
    .replace(/(?:…|\.{2,})(?=\s+\p{Ll})/gu, ',')
    .replace(/…|\.{2,}/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
  return lang === 'ru' ? restoreYo(result) : result;
}
