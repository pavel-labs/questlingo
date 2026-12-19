import fs from 'node:fs';
import path from 'node:path';
import { Dictionary } from '../../src/main/spelling/dictionary';
import { GAME_WORDS } from '../../src/main/spelling/gameWords';

const FOLDER = 'node_modules/spellchecker-wasm/lib';
const read = (file: string) => fs.readFileSync(path.join(FOLDER, `frequency_${file}.txt`), 'utf8');

// The same lists that the build copies next to the app
export const dictionary = new Dictionary(
  [read('dictionary_en_US_60size_1M_1gram_20090715'), read('dictionary_en_82_765')],
  read('bigramdictionary_en_243_342'),
  GAME_WORDS,
);
