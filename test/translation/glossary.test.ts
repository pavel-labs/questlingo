import { expect, it } from 'vitest';
import { parseGlossary, protectGlossary } from '../../src/main/translation/glossary';

const glossary = parseGlossary('Qeynos = Кейнос\nQeynos Guard = Стража Кейноса\nbroken line');

it('prefers longer names', () => {
  const { text, restore } = protectGlossary('The Qeynos Guard is in Qeynos.', glossary);
  expect(text).toBe('The XQ1 is in XQ2.');
  expect(restore('XQ1 в XQ2.')).toBe('Стража Кейноса в Кейнос.');
});

it('detects lost and repeated names', () => {
  const { restore } = protectGlossary('The Qeynos Guard is in Qeynos.', glossary);
  expect(restore('XQ1 здесь.')).toBeNull();
  expect(restore('XQ1 в XQ1.')).toBeNull();
});
