import asc from 'assemblyscript/asc';
import { build } from 'esbuild';
import fs from 'node:fs';
import { esbuildReactCompiler } from './tools/reactCompiler.ts';

const OUT_DIR = 'out';
const PAGES = ['overlay', 'region'];
const TESSDATA = 'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz';
const DICTIONARIES = 'node_modules/spellchecker-wasm/lib';

const common = { bundle: true, outdir: OUT_DIR, logLevel: 'warning' };

fs.rmSync(OUT_DIR, { recursive: true, force: true });

await build({
  ...common,
  entryPoints: {
    main: 'src/main/index.ts',
    translationWorker: 'src/main/translation/engines/worker.ts',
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
  entryPoints: PAGES.map((page) => `src/preload/${page}.ts`),
  outdir: `${OUT_DIR}/preload`,
  outExtension: { '.js': '.cjs' },
  platform: 'node',
  format: 'cjs',
  external: ['electron'],
});

await build({
  ...common,
  entryPoints: ['src/renderer/overlay/index.tsx', 'src/renderer/region/index.ts'],
  outbase: 'src/renderer',
  platform: 'browser',
  plugins: [esbuildReactCompiler],
  jsx: 'automatic',
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
});

const { error, stderr } = await asc.main([
  'src/wasm/multiply.ts',
  '--outFile',
  `${OUT_DIR}/multiply.wasm`,
  '--runtime=stub',
  '--enable=relaxed-simd',
  '--importMemory',
  '--noAssert',
  '-O3',
]);
if (error) throw new Error(`${stderr}`);

fs.copyFileSync('icon.ico', `${OUT_DIR}/icon.ico`);
for (const page of PAGES) {
  fs.copyFileSync(`src/renderer/${page}/index.html`, `${OUT_DIR}/${page}/index.html`);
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
