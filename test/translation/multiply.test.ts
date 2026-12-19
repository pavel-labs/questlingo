import asc from 'assemblyscript/asc';
import { beforeAll, expect, it } from 'vitest';

const ROWS = 3;
const WIDTH = 32;
const COLUMNS = 16;
const COLUMNS_IN_BLOCK = 8;
const VECTOR_SIZE = 16;

type Multiply = (...args: number[]) => void;

const memory = new WebAssembly.Memory({ initial: 16 });
let functions: { multiplyAndAddBias: Multiply; prepareA: Multiply };

beforeAll(async () => {
  let binary = new Uint8Array();
  const { error, stderr } = await asc.main(
    [
      'src/wasm/multiply.ts',
      '--outFile',
      'a.wasm',
      '--runtime',
      'stub',
      '--importMemory',
      '-O3',
    ].concat('--enable', 'relaxed-simd'),
    { writeFile: (_name, content) => void (binary = content as Uint8Array<ArrayBuffer>) },
  );
  if (error) throw new Error(`${stderr}`);
  const { instance } = await WebAssembly.instantiate(binary, { env: { memory } });
  functions = instance.exports as typeof functions;
});

it('multiplies matrices in the format of the engine', () => {
  const a = Array.from({ length: ROWS * WIDTH }, (_, i) => (i * 7) % 61);
  const b = Array.from({ length: COLUMNS * WIDTH }, (_, i) => ((i * 13) % 101) - 50);
  const bias = Array.from({ length: COLUMNS }, (_, i) => i - 5);

  const [aStart, bStart, biasStart, outputStart] = [1024, 4096, 8192, 12288];
  new Uint8Array(memory.buffer).set(a, aStart);
  new Float32Array(memory.buffer).set(bias, biasStart / 4);
  // Sixteen numbers of every column lie together, eight columns in a block
  b.forEach((value, i) => {
    const column = Math.floor(i / WIDTH);
    const row = i % WIDTH;
    const block = Math.floor(column / COLUMNS_IN_BLOCK) * COLUMNS_IN_BLOCK * WIDTH;
    const part = Math.floor(row / VECTOR_SIZE) * COLUMNS_IN_BLOCK + (column % COLUMNS_IN_BLOCK);
    new Int8Array(memory.buffer)[bStart + block + part * VECTOR_SIZE + (row % VECTOR_SIZE)] = value;
  });

  const args = [aStart, 2, 0, bStart, 4, 0, biasStart, 1, ROWS, WIDTH, COLUMNS, outputStart];
  functions.multiplyAndAddBias(...args);

  const output = [...new Float32Array(memory.buffer, outputStart, ROWS * COLUMNS)];
  const expected = output.map((_, i) => {
    const row = a.slice(Math.floor(i / COLUMNS) * WIDTH).slice(0, WIDTH);
    const column = b.slice((i % COLUMNS) * WIDTH).slice(0, WIDTH);
    return row.reduce((sum, value, k) => sum + value * column[k], 0) / 8 + bias[i % COLUMNS];
  });
  expect(output).toEqual(expected);
});

it('turns numbers into bytes', () => {
  const numbers = [0, 1, -1, 0.26, 100, -100, 0.24, 2, ...Array(8).fill(0)];
  new Float32Array(memory.buffer).set(numbers, 256);
  functions.prepareA(1024, 2, 0, 1, 16, 4096);

  const bytes = [...new Uint8Array(memory.buffer, 4096, 8)];
  expect(bytes).toEqual([127, 129, 125, 128, 254, 0, 127, 131]);
});
