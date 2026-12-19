import { describe, expect, it } from 'vitest';
import { getSpokenText } from '../../src/main/speech/pronunciation/spokenText';
import { addWords } from '../../src/main/speech/pronunciation/stress';
import { STRESSED_WORDS } from '../../src/main/speech/pronunciation/stressedWords';
import { trimSilence } from '../../src/renderer/overlay/features/speech/samples';

describe('getSpokenText', () => {
  it.each([
    ['Волки: 3/10', 'Волки: 3 из 10'],
    ['Глава IV', 'Глава 4'],
    ['Награда: 12 000 золотых', 'Награда: 12000 золотых'],
    ['*вздыхает* «Пенная фляга»... Помню.', 'вздыхает. Пенная фляга. Помню.'],
    ['Я… я не знаю.', 'Я, я не знаю.'],
  ])('reads "%s" as "%s"', (text, expected) => {
    expect(getSpokenText(text, 'ru')).toBe(expected);
  });

  it('knows the other languages', () => {
    expect(getSpokenText('„Wilki”: 3/10', 'pl')).toBe('Wilki: 3 z 10');
    expect(getSpokenText('Les loups : 3/10', 'fr')).toBe('Les loups : 3 sur 10');
    expect(getSpokenText("L'épée de Louis XIV", 'fr')).toBe("L'épée de Louis 14");
  });

  it.each([
    ['Ее брат еще ждет.', 'Её брат ещё ждёт.'],
    ['Все готово, и все гоблины мертвы.', 'Всё готово, и все гоблины мертвы.'],
    ['Я все расскажу. Все знают об этом.', 'Я всё расскажу. Все знают об этом.'],
    ['Это все, что я знаю о нем.', 'Это всё, что я знаю о нём.'],
    ['Все уже ушли.', 'Все уже ушли.'],
  ])('restores "ё" in "%s"', (text, expected) => {
    expect(getSpokenText(text, 'ru')).toBe(expected);
  });
});

describe('addWords', () => {
  const CHAINS = 1024;
  const RULES = Buffer.from('rules');

  function createDictionary(chain: number, entry: number[]) {
    const header = Buffer.alloc(8);
    header.writeInt32LE(CHAINS, 0);
    header.writeInt32LE(8 + CHAINS + entry.length, 4);
    return Buffer.concat([
      header,
      Buffer.alloc(chain),
      Buffer.from([...entry, 0]),
      Buffer.alloc(CHAINS - chain - 1),
      RULES,
    ]);
  }

  function getChain(dictionary: Buffer, chain: number) {
    let position = 8;
    for (let index = 0; index <= chain; index++) {
      const start = position;
      while (dictionary[position] > 0) position += dictionary[position];
      if (index === chain) return [...dictionary.subarray(start, position)];
      position += 1;
    }
    return [];
  }

  it('puts words where the engine looks for them', () => {
    // the real dictionary has "перепелА" in this chain
    const chain = 803;
    const old = [4, 0xc1, 0x04, 0x41];
    const result = addWords(createDictionary(chain, old), ['перепелА']);

    const [length, flags, ...rest] = getChain(result, chain);
    expect(length).toBe(8);
    expect(flags).toBe(0xc5);
    expect(rest.slice(5)).toEqual([0x44, ...old]);
  });

  it('moves the rules and keeps their alignment', () => {
    const dictionary = createDictionary(0, []);
    const result = addWords(dictionary, ['потОм', 'ужЕ']);
    const start = result.readInt32LE(4);
    expect(result.subarray(start).toString()).toBe('rules');
    expect((start - dictionary.readInt32LE(4)) % 4).toBe(0);
  });

  it('knows one stressed vowel in every word', () => {
    const wrong = STRESSED_WORDS.filter((word) => !/^[а-я]*[АЕИОУЫЭЮЯ][а-я]*$/.test(word));
    expect(wrong).toEqual([]);
    expect(new Set(STRESSED_WORDS).size).toBe(STRESSED_WORDS.length);
  });
});

describe('trimSilence', () => {
  it('leaves only a short edge around the sound', () => {
    const samples = new Float32Array(1000);
    samples.fill(0.5, 400, 600);
    const trimmed = trimSilence({ samples, sampleRate: 1000 });
    expect(trimmed.samples).toHaveLength(259);
    expect(trimmed.samples[30]).toBe(0.5);
  });

  it('does not change silence', () => {
    const samples = new Float32Array(10);
    expect(trimSilence({ samples, sampleRate: 1000 }).samples).toHaveLength(10);
  });
});
