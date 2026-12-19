// Written in AssemblyScript. The translation engine spends most of its time here, and its own
// version of these functions does without the instructions made for neural networks.

const VECTOR_SIZE = 16;
const COLUMNS: usize = 8;

function sum(a: v128, b: v128, c: v128, d: v128): v128 {
  const first = i32x4.add(v128.shuffle<i32>(a, b, 0, 4, 2, 6), v128.shuffle<i32>(a, b, 1, 5, 3, 7));
  const second = i32x4.add(
    v128.shuffle<i32>(c, d, 0, 4, 2, 6),
    v128.shuffle<i32>(c, d, 1, 5, 3, 7),
  );
  return i32x4.add(v128.shuffle<i64>(first, second, 0, 2), v128.shuffle<i64>(first, second, 1, 3));
}

function toOutput(sums: v128, factor: v128, bias: v128): v128 {
  return f32x4.add(f32x4.mul(f32x4.convert_i32x4_s(sums), factor), bias);
}

// The engine keeps matrix B in blocks of 8 columns. A block holds 16 numbers of the first column,
// then 16 numbers of the second one and so on.
export function multiplyAndAddBias(
  a: usize,
  scaleA: f32,
  _zeroA: f32,
  b: usize,
  scaleB: f32,
  _zeroB: f32,
  bias: usize,
  multiplier: f32,
  rowsA: usize,
  width: usize,
  columnsB: usize,
  output: usize,
): void {
  const factor = f32x4.splat(multiplier / (scaleA * scaleB));

  for (let column: usize = 0; column < columnsB; column += COLUMNS) {
    const block = b + column * width;
    const blockEnd = block + COLUMNS * width;
    const columnBias = bias + column * sizeof<f32>();

    for (let row: usize = 0; row < rowsA; row++) {
      let left = a + row * width;
      let sum0 = i32x4.splat(0);
      let sum1 = sum0;
      let sum2 = sum0;
      let sum3 = sum0;
      let sum4 = sum0;
      let sum5 = sum0;
      let sum6 = sum0;
      let sum7 = sum0;

      for (let right = block; right < blockEnd; right += VECTOR_SIZE * COLUMNS) {
        const numbers = v128.load(left);
        sum0 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right), numbers, sum0);
        sum1 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 16), numbers, sum1);
        sum2 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 32), numbers, sum2);
        sum3 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 48), numbers, sum3);
        sum4 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 64), numbers, sum4);
        sum5 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 80), numbers, sum5);
        sum6 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 96), numbers, sum6);
        sum7 = i32x4.relaxed_dot_i8x16_i7x16_add_s(v128.load(right, 112), numbers, sum7);
        left += VECTOR_SIZE;
      }

      const target = output + (row * columnsB + column) * sizeof<f32>();
      const start = toOutput(sum(sum0, sum1, sum2, sum3), factor, v128.load(columnBias));
      const end = toOutput(sum(sum4, sum5, sum6, sum7), factor, v128.load(columnBias, 16));
      v128.store(target, start);
      v128.store(target, end, 16);
    }
  }
}

function quantize(input: usize, scale: v128): v128 {
  return i32x4.relaxed_trunc_f32x4_s(f32x4.nearest(f32x4.mul(v128.load(input), scale)));
}

// Turns numbers into bytes from 0 to 254, where 127 stands for zero
export function prepareA(
  input: usize,
  scale: f32,
  _zero: f32,
  rows: usize,
  columns: usize,
  output: usize,
): void {
  const scales = f32x4.splat(scale);
  const end = output + rows * columns;

  while (output < end) {
    const low = i16x8.narrow_i32x4_s(quantize(input, scales), quantize(input + 16, scales));
    const high = i16x8.narrow_i32x4_s(quantize(input + 32, scales), quantize(input + 48, scales));
    const bytes = i8x16.max_s(i8x16.narrow_i16x8_s(low, high), i8x16.splat(-127));
    v128.store(output, i8x16.add(bytes, i8x16.splat(127)));
    input += VECTOR_SIZE * sizeof<f32>();
    output += VECTOR_SIZE;
  }
}
