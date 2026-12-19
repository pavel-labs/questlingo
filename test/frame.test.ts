import { describe, expect, it } from 'vitest';
import {
  addContext,
  getFrames,
  isFormal,
  removeContext,
  removeFrame,
  type People,
} from '../src/main/translation/frame';

const MEN: People = { speaker: 'male', listener: 'male' };
const isWord = (word: string) => word !== 'thexian';

describe('getFrames', () => {
  it('tells who speaks to whom', () => {
    expect(getFrames('I know you.', MEN, isWord)[0]).toBe('Ben said: "Bob, I know you."');
    expect(getFrames('I know you.', { speaker: 'female', listener: 'male' }, isWord)[0]).toBe(
      'Anna said: "Bob, I know you."',
    );
    expect(getFrames('Return to Mira.', { speaker: 'male', listener: 'female' }, isWord)[0]).toBe(
      'Anna said: "Emma, return to Mira."',
    );
  });

  it('keeps the capital letter of a name', () => {
    expect(getFrames('Thexian sent me.', MEN, isWord)[0]).toBe('Ben said: "Bob, Thexian sent me."');
    expect(getFrames('Wolves killed him.', MEN, isWord)[0]).toBe(
      'Ben said: "Bob, wolves killed him."',
    );
  });

  it.each([
    'The Wolves of Antonica.',
    'Wolves killed: 3/10',
    'Ask Emma.',
    'He said "no".',
    'Kill him?',
  ])('does not change "%s"', (text) => {
    expect(getFrames(text, MEN, isWord)).toEqual([]);
  });
});

describe('removeFrame', () => {
  it.each([
    ['Бен сказал: «Боб, я ждал тебя».', 'I waited.', 'Я ждал тебя.'],
    ['Emma řekla: „Bobe, jsi připraven?“', 'Are you ready?', 'Jsi připraven?'],
    ['Ben dijo: "¡Bob, lo hiciste!"', 'You did it!', '¡Lo hiciste!'],
    ['Ben sagte: „Bob, komm her!“', 'Come here!', 'Komm her!'],
    ['Бобе, дай мені меч!', 'Give me the sword!', 'Дай мені меч!'],
  ])('%s', (translation, sentence, expected) => {
    expect(removeFrame(translation, sentence)).toBe(expected);
  });

  it.each([
    ['Бен сказал: «Я вижу Боба и волка».', 'I see a wolf.'],
    ['Бен сказал: «Боб, да».', 'I have been waiting for you.'],
    ['Принеси меч.', 'Bring the sword.'],
  ])('rejects "%s"', (translation, sentence) => {
    expect(removeFrame(translation, sentence)).toBeNull();
  });
});

describe('isFormal', () => {
  it('finds formal forms', () => {
    expect(isFormal('Принесите мне меч.', 'Bring me the sword.', 'ru')).toBe(true);
    expect(isFormal('Принеси мне меч.', 'Bring me the sword.', 'ru')).toBe(false);
    expect(isFormal('Отнеси вместе со мной.', 'Carry it with me.', 'ru')).toBe(false);
    expect(isFormal('Bringen Sie mir das Schwert.', 'Bring me the sword.', 'de')).toBe(true);
    expect(isFormal('Apportez-moi une épée.', 'Bring me a sword.', 'fr')).toBe(true);
  });

  it('expects them when there are many listeners', () => {
    expect(isFormal('Вы все умрете!', 'You all will die!', 'ru')).toBe(false);
  });
});

describe('addContext', () => {
  it('joins a sentence with a pronoun to the previous one', () => {
    expect(addContext('Keep it safe.', 'Take this map.', isWord)).toBe(
      'Take this map - keep it safe.',
    );
    expect(addContext('Come back.', 'Take this map.', isWord)).toBeNull();
    expect(addContext('It is old.', '', isWord)).toBeNull();
  });

  it('is removed from the translation', () => {
    expect(removeContext('Возьми карту — береги ее.')).toBe('Береги ее.');
    expect(removeContext('Возьми карту, береги ее.')).toBeNull();
  });
});
