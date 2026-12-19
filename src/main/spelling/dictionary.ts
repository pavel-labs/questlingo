import fs from 'node:fs';
import path from 'node:path';
import { GAME_WORDS } from './gameWords';

const BACKOFF = 0.4;
const UNKNOWN_COUNT = 10;
const MAX_SHORT_WORD = 3;

const SUFFIXES = /'(?:s|ll|ve|d|re|m)$/;
const NEGATIONS =
  /^(is|are|was|were|has|have|had|do|does|did|ca|wo|could|would|should|must|need|ai)n't$/;

// hasn't → has, they'll → they
const getBase = (word: string) => word.replace(NEGATIONS, '$1').replace(SUFFIXES, '');

// How often words and pairs of words are used in English texts
export class Dictionary {
  private words = new Map<string, number>();
  private pairs = new Map<string, number>();
  private total = 0;

  constructor(words: string[], pairs: string, extraWords: Iterable<string> = []) {
    const [main] = words;
    for (const list of words) this.addWords(list, list === main);
    for (const line of pairs.split('\n')) {
      const end = line.lastIndexOf(' ');
      if (end > 0) this.pairs.set(line.slice(0, end), Number(line.slice(end + 1)));
    }
    for (const word of extraWords) {
      if (!this.words.has(word)) this.words.set(word, UNKNOWN_COUNT);
    }
  }

  static load(folder: string, extraWords: Iterable<string>) {
    const read = (file: string) => fs.readFileSync(path.join(folder, file), 'utf8');
    return new Dictionary([read('words-us.txt'), read('words.txt')], read('pairs.txt'), extraWords);
  }

  has(word: string): boolean {
    return this.words.has(word) || NEGATIONS.test(word) || this.words.has(getBase(word));
  }

  getCount(word: string): number {
    const counts = [word, getBase(word)].map((form) => this.words.get(form) ?? UNKNOWN_COUNT);
    return Math.max(...counts);
  }

  hasPair(first: string, second: string): boolean {
    return this.pairs.has(`${first} ${second}`);
  }

  // Logarithm of the probability that the word follows the previous one
  getChance(word: string, previous: string): number {
    const pair = this.pairs.get(`${previous} ${word}`);
    if (pair) return Math.log(pair / Math.max(pair, this.getCount(previous)));
    return Math.log((BACKOFF * this.getCount(word)) / this.total);
  }

  // The second list is full of abbreviations, so its short words are not trusted
  private addWords(list: string, isMain: boolean) {
    for (const line of list.split('\n')) {
      const [word, value] = line.trim().toLowerCase().split(/\s+/);
      const count = Number(value);
      if (!count || (!isMain && word.length <= MAX_SHORT_WORD && !this.words.has(word))) continue;
      this.words.set(word, (this.words.get(word) ?? 0) + count);
      this.total += count;
    }
  }
}

let english: Dictionary | null = null;

// Reading the lists takes a third of a second, so they wait until somebody needs them
export function getDictionary(): Dictionary {
  english ??= Dictionary.load(path.join(import.meta.dirname, 'dictionary'), GAME_WORDS);
  return english;
}
