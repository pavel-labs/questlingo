import { describe, expect, it } from 'vitest';
import { fixCapitals, joinLines, mergeSplitSentences } from '../../src/main/text/format';

describe('joinLines', () => {
  it('joins hyphenated words', () => {
    expect(joinLines(['I must gather ', 'the pel-', 'ts now.'])).toBe(
      'I must gather the pelts now.',
    );
  });
});

describe('mergeSplitSentences', () => {
  it('joins a sentence that was divided into two paragraphs', () => {
    expect(mergeSplitSentences(['He went into the old', 'mine today.', 'Find him.'])).toEqual([
      'He went into the old mine today.',
      'Find him.',
    ]);
  });

  it('keeps titles and finished sentences apart', () => {
    const paragraphs = ['The Lost Brother', 'Find him in the mine.', 'and come back'];
    expect(mergeSplitSentences(paragraphs)).toEqual(paragraphs);
  });
});

describe('fixCapitals', () => {
  it.each([
    ['THE LOST CARAVAN', 'The Lost Caravan.'],
    ['HALT!', 'Halt!'],
    [
      'I HAVE WAITED HERE FOR YOU ALL NIGHT. BRING THE KEY!',
      'I have waited here for you all night. Bring the key!',
    ],
    ['Bring the key to Mira.', 'Bring the key to Mira.'],
  ])('%s', (text, expected) => {
    expect(fixCapitals(text)).toBe(expected);
  });
});
