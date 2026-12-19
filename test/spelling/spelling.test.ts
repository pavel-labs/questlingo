import { describe, expect, it } from 'vitest';
import { GAME_WORDS } from '../../src/main/spelling/gameWords';
import { Speller } from '../../src/main/spelling/speller';
import { dictionary } from './dictionary';

const speller = new Speller(dictionary, GAME_WORDS);
const fix = (text: string) => speller.fixLines([text])[0];

describe('fixLines', () => {
  it.each([
    ["But 1 think 1'll stay. | must.", "But I think I'll stay. I must."],
    ['Ignore the arufact, ume is short.', 'Ignore the artifact, time is short.'],
    ["I 0idn't see your sheeld.", "I didn't see your shield."],
    ['All nght, I can wair.', 'All right, I can wait.'],
    ['Look under arock nearthe river.', 'Look under a rock near the river.'],
    ['Wait here.Run!', 'Wait here. Run!'],
  ])('%s', (text, expected) => {
    expect(fix(text)).toBe(expected);
  });

  it.each([
    'It costs 1 gold.',
    'Reach level 1 first.',
    '1 of them, 10 left',
    'Wolves killed: 0/10',
    'Return to Dorn and Corvin in Qeynos.',
    'Thom is waiting. Dorn will know. Ilsa saw it.',
    'GERDA HOFFMAN',
    'The hag brews a potion for the wight.',
    "I'll be needin' a wee bit o' help with me forge.",
    "'Tis an ancient rune. He goeth there.",
    'I slew the beast and hung its horns in the hall.',
  ])('leaves "%s" unchanged', (text) => {
    expect(fix(text)).toBe(text);
  });

  it('learns the mistakes of the font', () => {
    const text = 'My brocher wenc co che norch wich anocher man. Nobody can cell me where he is.';
    expect(fix(text)).toBe(
      'My brother went to the north with another man. Nobody can tell me where he is.',
    );
  });

  it('does not touch words divided between lines', () => {
    expect(speller.fixLines(['The adven-', 'turer is here.'])).toEqual([
      'The adven-',
      'turer is here.',
    ]);
  });
});

it('measures the share of real words', () => {
  expect(speller.getQuality(['I have seen a wolf.'])).toBe(1);
  expect(speller.getQuality(['I hxve sezn', 'a wolf.'])).toBeCloseTo(0.6);
});
