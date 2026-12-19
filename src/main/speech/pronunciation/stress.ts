import fs from 'node:fs';
import path from 'node:path';
import { STRESSED_WORDS } from './stressedWords';

// The speech engine (eSpeak NG) guesses the stress of words that can be read in two ways, for
// example "уже" or "потом", and is often wrong. Its dictionary is a hash table: the number of
// chains, the position of the rules, the chains and the rules. A chain holds the words with
// the same hash and ends with a zero. The first word that matches wins, so new words go first.

const CHAINS = 1024;
const HEADER_SIZE = 8;
const RULES_ALIGNMENT = 4;

// Letters take 6 bits each, and the most frequent pairs have their own codes
const FIRST_LETTER = 'а'.charCodeAt(0);
const LETTER_COUNT = 34;
const PAIRS =
  'ла на та ав ов не ре ви ак ок ал ил ан ен ин нн он ын во ро со оп рп ар ер ир ор тс яс'.split(
    ' ',
  );

const PACKED = 0x40;
const WITHOUT_SOUNDS = 0x80;
const STRESS = 0x40;

function packWord(word: string): number[] {
  const codes: number[] = [];
  for (let i = 0; i < word.length; i++) {
    const pair = PAIRS.indexOf(word.slice(i, i + 2));
    if (pair >= 0) {
      codes.push(LETTER_COUNT + 1 + pair);
      i += 1;
    } else {
      codes.push(word.charCodeAt(i) - FIRST_LETTER + 1);
    }
  }
  const bits = codes.map((code) => code.toString(2).padStart(6, '0')).join('');
  return bits.match(/.{1,8}/g)!.map((byte) => parseInt(byte.padEnd(8, '0'), 2));
}

// The engine packs a word in place, so the hash also covers the rest of the original text
function getHash(word: string, packed: number[]) {
  const bytes = [...packed, ...Buffer.from(word).subarray(packed.length), 0];
  const text = bytes.slice(0, bytes.indexOf(0));
  const hash = text.reduce((result, byte) => {
    const next = result * 8 + byte;
    return (next % CHAINS) ^ (next >> 8);
  }, 0);
  return (hash + text.length) % CHAINS;
}

// The stressed vowel is a capital letter: "потОм"
function createEntry(markedWord: string) {
  const word = markedWord.toLowerCase();
  const packed = packWord(word);
  const start = markedWord.slice(0, markedWord.search(/[А-ЯЁ]/) + 1);
  const syllable = start.match(/[аеёиоуыэюя]/gi)!.length;

  const content = [WITHOUT_SOUNDS | PACKED | packed.length, ...packed, STRESS | syllable];
  return { chain: getHash(word, packed), entry: Buffer.from([content.length + 1, ...content]) };
}

export function addWords(dictionary: Buffer, words: string[]): Buffer {
  if (dictionary.readInt32LE(0) !== CHAINS) throw new Error('Unknown format of the dictionary');

  const added = Array.from({ length: CHAINS }, (): Buffer[] => []);
  for (const word of words) {
    const { chain, entry } = createEntry(word);
    added[chain].push(entry);
  }

  const chains: Buffer[] = [];
  let position = HEADER_SIZE;
  for (const entries of added) {
    const start = position;
    while (dictionary[position] > 0) position += dictionary[position];
    position += 1;
    chains.push(...entries, dictionary.subarray(start, position));
  }

  const size = added.flat().reduce((sum, entry) => sum + entry.length, 0);
  const padding = Buffer.alloc(-size & (RULES_ALIGNMENT - 1));
  const header = Buffer.from(dictionary.subarray(0, HEADER_SIZE));
  header.writeInt32LE(header.readInt32LE(4) + size + padding.length, 4);
  return Buffer.concat([header, ...chains, padding, dictionary.subarray(position)]);
}

// Every voice has its own copy of the dictionary
export function addStressedWords(dataFolder: string) {
  const file = path.join(dataFolder, 'ru_dict');
  const listFile = path.join(dataFolder, 'ru_dict.added');
  const list = STRESSED_WORDS.join(' ');
  if (fs.existsSync(listFile) && fs.readFileSync(listFile, 'utf8') === list) return;

  fs.writeFileSync(`${file}.tmp`, addWords(fs.readFileSync(file), STRESSED_WORDS));
  fs.renameSync(`${file}.tmp`, file);
  fs.writeFileSync(listFile, list);
}
