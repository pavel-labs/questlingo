import { describe, expect, it } from 'vitest';
import {
  describeGesture,
  formatGesture,
  formatRemark,
  splitAside,
} from '../../src/main/translation/asides';

describe('splitAside', () => {
  it.each([
    ['*sighs* I miss him.', { text: 'sighs', isGesture: true }, 'I miss him.'],
    ['(Knock her out) Good night!', { text: 'Knock her out', isGesture: false }, 'Good night!'],
    ['(sob)', { text: 'sob', isGesture: true }, ''],
    ['When we *cough*, *cough* arrived.', null, 'When we arrived.'],
    ['Ask him (or me).', null, 'Ask him (or me).'],
  ])('%s', (sentence, aside, speech) => {
    expect(splitAside(sentence)).toEqual({ aside, speech });
  });
});

describe('describeGesture', () => {
  it.each([
    ['looks at you', 'He looks at you.'],
    ['Sigh', 'He sighs.'],
    ['cry', 'He cries.'],
    ['laughing', 'He is laughing.'],
    ['hic', null],
  ])('%s', (gesture, expected) => {
    expect(describeGesture(gesture, 'male')).toBe(expected);
  });

  it('knows who does it', () => {
    expect(describeGesture('sighs', 'female')).toBe('She sighs.');
  });
});

it('formats the translation as in the original', () => {
  expect(formatGesture('Он смотрит на тебя.')).toBe('*смотрит на тебя*');
  expect(formatGesture('Wzdycha.')).toBe('*wzdycha*');
  expect(formatRemark('Уйти.')).toBe('(Уйти)');
});
