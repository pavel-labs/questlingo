import { expect, it } from 'vitest';
import { fromBitmap } from '../../src/main/screen/picture';

it('changes the order of colors and drops the transparency', () => {
  const bitmap = Uint8Array.from([1, 2, 3, 255, 4, 5, 6, 255]);
  expect(fromBitmap(bitmap, 2, 1)).toEqual({
    data: Uint8Array.from([3, 2, 1, 6, 5, 4]),
    width: 2,
    height: 1,
  });
});
