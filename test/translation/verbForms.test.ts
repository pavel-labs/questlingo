import { expect, it } from 'vitest';
import { correctForms } from '../../src/main/translation/russian/verbForms';

it.each([
  ['Я вознаградю тебя.', 'Я вознагражу тебя.'],
  ['Я тебя завтра освободлю.', 'Я тебя завтра освобожу.'],
  ['Я защитю вас и схватю его.', 'Я защищу вас и схвачу его.'],
  ['Я бросю меч, но отомстю.', 'Я брошу меч, но отомщу.'],
  ['Уничтожи их!', 'Уничтожь их!'],
])('%s', (translation, expected) => {
  expect(correctForms(translation)).toBe(expected);
});

it.each([
  'Я люблю тебя и не сплю.',
  'Я видел дядю и всю семью.',
  'Я отдам это князю.',
  'Я не медлю.',
  'Верни меч вождю.',
])('leaves "%s" unchanged', (translation) => {
  expect(correctForms(translation)).toBe(translation);
});
