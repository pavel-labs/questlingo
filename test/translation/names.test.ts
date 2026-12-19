import { describe, expect, it } from 'vitest';
import { swapCreature } from '../../src/main/translation/fantasy/creatures';
import { transliterateNames } from '../../src/main/translation/russian/transliterate';

describe('swapCreature', () => {
  it('swaps the creature and restores its ending', () => {
    const swapped = swapCreature('Kobolds! Kill ten kobolds.', 'ru');
    expect(swapped?.text).toBe('Goblins! Kill ten goblins.');
    expect(swapped?.restore('Гоблины! Убей десять гоблинов.')).toBe(
      'Кобольды! Убей десять кобольдов.',
    );
  });

  it('follows the spelling rules', () => {
    const swapped = swapCreature('The liches are coming.', 'ru');
    expect(swapped?.text).toBe('The goblins are coming.');
    expect(swapped?.restore('Гоблины, гоблинов, гоблином.')).toBe('Личи, личей, личем.');
    expect(swapCreature('Sarnaks.', 'pl')?.restore('Gobliny z goblinem.')).toBe(
      'Sarnaki z sarnakiem.',
    );
  });

  it('gives up when the creature is lost', () => {
    expect(swapCreature('Kill ten kobolds.', 'ru')?.restore('Убей десять.')).toBeNull();
  });

  it('does nothing when the result would be ambiguous', () => {
    expect(swapCreature('Kobolds and goblins.', 'ru')).toBeNull();
    expect(swapCreature('Kobolds and gnolls.', 'ru')).toBeNull();
    expect(swapCreature('Kill ten kobolds.', 'de')).toBeNull();
  });
});

describe('transliterateNames', () => {
  it.each([
    ['Добро пожаловать в Qeynos!', 'Добро пожаловать в Кейнос!'],
    ["Xar'thul проснулся.", "Ксар'тул проснулся."],
    ["D'Lere и Goodblade", "Д'Лер и Гудблад"],
    ['XQ1 получает 50 XP.', 'XQ1 получает 50 XP.'],
  ])('%s', (text, expected) => {
    expect(transliterateNames(text, 'ru')).toBe(expected);
  });

  it('leaves other alphabets alone', () => {
    expect(transliterateNames('Witaj w Qeynos!', 'pl')).toBe('Witaj w Qeynos!');
  });
});
