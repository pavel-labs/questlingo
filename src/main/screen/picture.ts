// Three bytes per pixel: red, green and blue
export interface Picture {
  data: Uint8Array;
  width: number;
  height: number;
}

// Electron keeps pictures as blue, green, red and alpha
export function fromBitmap(bitmap: Uint8Array, width: number, height: number): Picture {
  const data = new Uint8Array(width * height * 3);
  for (let from = 0, to = 0; to < data.length; from += 4, to += 3) {
    data[to] = bitmap[from + 2];
    data[to + 1] = bitmap[from + 1];
    data[to + 2] = bitmap[from];
  }
  return { data, width, height };
}
