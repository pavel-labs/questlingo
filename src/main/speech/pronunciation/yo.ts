import { Eyo, safeDictionary } from 'eyo-kernel';

const END = '(?![а-яё])';
const everything = (before: string, after: string) =>
  new RegExp(`(?<=(?<![а-яё])${before}вс)е${END}${after}`, 'gi');

// "все" means "everybody" or "everything", and only the second one has "ё"
const EVERYTHING = [
  everything(
    '',
    `(?= (?:это|этого|равно|ещё|же|время|хорошо|готово|остальное|будет|было|в порядке|пропало|кончено|ясно|понятно|так|такое|возможное|необходимое)${END})`,
  ),
  // "всё ближе"
  everything('', `(?= (?!уже)[а-яё]+(?:ее|же|ше|че)${END})`),
  // "всё изменилось", "всё получится"
  everything('', `(?= (?:не |уже )?[а-яё]+(?:ло|лось|[её]т|ит|[её]тся|ится)${END})`),
  // "всё, что ты знаешь о них"
  everything('', '(?=,? (?:что|чего|обо?) )'),
  // "я всё понял"
  everything('(?:я|ты|он|она|кто) ', ''),
  // "это всё"
  everything('(?:это|и|вот|мне|тебе|на|за) ', '(?=[.,!?]|$)'),
];

// "о нём", "в чём"
const PRONOUNS = new RegExp(`(?<=(?<![а-яё])(?:о|в|на|при) [нч])е(?=м${END})`, 'gi');

let eyo: Eyo | null = null;

// The letter "ё" is usually written as "е", but it changes the sound and the stress of a word
export function restoreYo(text: string): string {
  if (!eyo) {
    eyo = new Eyo();
    eyo.dictionary.set(safeDictionary);
  }
  return [...EVERYTHING, PRONOUNS].reduce(
    (result, pattern) => result.replace(pattern, 'ё'),
    eyo.restore(text),
  );
}
