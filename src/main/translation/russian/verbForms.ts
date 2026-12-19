import { matchCase } from '../replace';

// The model makes up forms of verbs that change their last consonant: "я освободю", not "освобожу"
const ENDINGS: [RegExp, string][] = [
  [
    /(?<=возвра|запре|защи|осве|освя|обра|ощу|порабо|посвя|посе|похи|превра|прекра|сокра|укро)тю$/,
    'щу',
  ],
  [/стю$/, 'щу'],
  [/тю$/, 'чу'],
  [/[дз]л?ю$/, 'жу'],
  [/сл?ю$/, 'шу'],
  [/(?<=[бвмп])ю$/, 'лю'],
];
const REAL_WORDS =
  /^(?:всю|петлю|дядю|т[её]тю|гостю|вождю|медведю|князю|дождю|(?:за)?мыслю|(?:разо)?злю|(?:про)?длю|медлю)$/i;

const WRONG_FORMS: Record<string, string> = {
  зельев: 'зелий',
  клануться: 'поклониться',
  навечу: 'навещу',
  побеспокои: 'побеспокой',
  победлю: 'одолею',
  победю: 'одолею',
  прави: 'правь',
  прокляй: 'прокляни',
  развязай: 'развяжи',
  разбуду: 'разбужу',
  согласюсь: 'соглашусь',
  съю: 'съем',
  убедлю: 'уговорю',
  убедю: 'уговорю',
  убещу: 'уговорю',
  уничтожи: 'уничтожь',
};

const WORD = /(?<![а-яё])[а-яё]+(?![а-яё])/gi;
const FIRST_PERSON = /(?<=(?<![а-яё])я (?:[а-яё]+,? ){0,4})[а-яё]+ю(?![а-яё])/gi;

export function correctForms(translation: string): string {
  return translation
    .replace(WORD, (word) => {
      const form = WRONG_FORMS[word.toLowerCase()];
      return form ? matchCase(form, word) : word;
    })
    .replace(FIRST_PERSON, (word) => {
      const ending = !REAL_WORDS.test(word) && ENDINGS.find(([pattern]) => pattern.test(word));
      return ending ? word.replace(...ending) : word;
    });
}
