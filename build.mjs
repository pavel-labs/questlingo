import asc from 'assemblyscript/asc';
import { build } from 'esbuild';
import fs from 'node:fs';

const OUT_DIR = 'out';
const TESSDATA = 'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz';
const DICTIONARIES = 'node_modules/spellchecker-wasm/lib';

const common = { bundle: true, outdir: OUT_DIR, logLevel: 'warning' };

fs.rmSync(OUT_DIR, { recursive: true, force: true });

await build({
  ...common,
  entryPoints: {
    main: 'src/main/main.ts',
    translationWorker: 'src/main/translation/worker.ts',
    speechProcess: 'src/main/speech/process.ts',
  },
  outExtension: { '.js': '.mjs' },
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
});

await build({
  ...common,
  entryPoints: ['src/main/preload.ts'],
  outExtension: { '.js': '.cjs' },
  platform: 'node',
  format: 'cjs',
  external: ['electron'],
});

await build({
  ...common,
  entryPoints: { ui: 'src/ui/index.tsx', region: 'src/ui/region.ts' },
  platform: 'browser',
  jsx: 'automatic',
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
});

const { error, stderr } = await asc.main([
  'src/wasm/multiply.ts',
  ...['--outFile', `${OUT_DIR}/multiply.wasm`],
  ...['--runtime', 'stub'],
  ...['--enable', 'relaxed-simd'],
  '--importMemory',
  '--noAssert',
  '-O3',
]);
if (error) throw new Error(`${stderr}`);

for (const file of ['index.html', 'region.html', 'style.css']) {
  fs.copyFileSync(`src/ui/${file}`, `${OUT_DIR}/${file}`);
}
fs.mkdirSync(`${OUT_DIR}/tessdata`);
fs.copyFileSync(TESSDATA, `${OUT_DIR}/tessdata/eng.traineddata.gz`);

const dictionaries = {
  'words-us.txt': 'frequency_dictionary_en_US_60size_1M_1gram_20090715.txt',
  'words.txt': 'frequency_dictionary_en_82_765.txt',
  'pairs.txt': 'frequency_bigramdictionary_en_243_342.txt',
};
fs.mkdirSync(`${OUT_DIR}/dictionary`);
for (const [name, source] of Object.entries(dictionaries)) {
  fs.copyFileSync(`${DICTIONARIES}/${source}`, `${OUT_DIR}/dictionary/${name}`);
}
