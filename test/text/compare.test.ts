import { describe, expect, it } from 'vitest';
import {
  compareQuests,
  isRepeat,
  isSeen,
  looksLikeDialog,
  looksLikeQuest,
} from '../../src/main/text/compare';

const QUEST =
  'I need to gather ten wolf pelts from the Antonica hills and return to Guard Bo in Qeynos before sunset.';

describe('isSeen', () => {
  it('tolerates OCR errors and scrolled text', () => {
    expect(isSeen(QUEST.replace('wolf', 'wo1f'), [QUEST])).toBe(true);
    expect(isSeen(QUEST.slice(30), [QUEST])).toBe(true);
  });

  it('detects a different quest', () => {
    const other =
      'Speak with the innkeeper about the missing shipment of ale and the strange noises.';
    expect(isSeen(other, [QUEST])).toBe(false);
  });
});

describe('compareQuests', () => {
  const firstPart = [
    'A Lost Shipment',
    'The innkeeper asked me to find the missing shipment of ale. She heard strange noises below the cellar. I should ask Guard',
  ];

  it('returns only the text that appeared after scrolling', () => {
    const scrolled = [
      'She heard strange noises below the cel1ar. I should ask Guard Bo about the old tunnels near the gate.',
      'My reward will be waiting in Qeynos.',
    ];
    expect(compareQuests(scrolled, firstPart.join('\n'))).toEqual({
      kind: 'continued',
      paragraphs: [
        'I should ask Guard Bo about the old tunnels near the gate.',
        'My reward will be waiting in Qeynos.',
      ],
    });
  });

  it('keeps the whole text when nothing was scrolled', () => {
    expect(compareQuests(firstPart, firstPart.join('\n'))).toEqual({
      kind: 'same',
      paragraphs: firstPart,
    });
  });

  it('keeps the whole text of another quest, even with a shared sentence', () => {
    const other = [
      'Wolves at the Gate',
      'I must kill ten wolves in the hills. She heard strange noises below the cellar.',
    ];
    expect(compareQuests(other, firstPart.join('\n'))).toEqual({
      kind: 'different',
      paragraphs: other,
    });
  });
});

describe('looksLikeQuest', () => {
  it('rejects low confidence and short text', () => {
    expect(looksLikeQuest(QUEST, 90)).toBe(true);
    expect(looksLikeQuest(QUEST, 40)).toBe(false);
    expect(looksLikeQuest('ae x oo', 95)).toBe(false);
  });
});

describe('looksLikeDialog', () => {
  it('accepts short lines and rejects noise', () => {
    expect(looksLikeDialog('Follow me.', 90)).toBe(true);
    expect(looksLikeDialog('ae', 90)).toBe(false);
    expect(looksLikeDialog('wall of random stones', 40)).toBe(false);
  });
});

describe('isRepeat', () => {
  it('allows small recognition mistakes', () => {
    const text = 'I will wait for you near the old mill until the morning';
    expect(isRepeat(text.replace('mill', 'mi11'), text)).toBe(true);
  });

  it('notices another text, even a short one', () => {
    expect(isRepeat('Yes.', 'No.')).toBe(false);
    expect(isRepeat('Hello there, friend.', '')).toBe(false);
    expect(
      isRepeat('I will wait for you. Bring the key and the map.', 'I will wait for you.'),
    ).toBe(false);
  });
});
