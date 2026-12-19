import { describe, expect, it } from 'vitest';
import { splitSentences } from '#shared/sentences';

describe('splitSentences', () => {
  it('splits on punctuation', () => {
    expect(splitSentences('Hello! Go now')).toEqual(['Hello!', 'Go now']);
    expect(splitSentences('"Stop!" he said. "Why?"')).toEqual(['"Stop!" he said.', '"Why?"']);
    expect(splitSentences('Он ушел… Я видел.')).toEqual(['Он ушел…', 'Я видел.']);
  });

  it('keeps abbreviations and unfinished words', () => {
    expect(splitSentences('Ask Mr. Smith. He knows.')).toEqual(['Ask Mr. Smith.', 'He knows.']);
    expect(splitSentences('I... I saw it!')).toEqual(['I... I saw it!']);
    expect(splitSentences('It was I. He knows.')).toEqual(['It was I.', 'He knows.']);
  });

  it('separates sentences without a space', () => {
    expect(splitSentences('Open the gate.Run!')).toEqual(['Open the gate.', 'Run!']);
  });
});
