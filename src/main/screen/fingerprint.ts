import type { TextLine } from '../ocr/ocr';
import type { Picture } from './picture';

const SIZE = 64;
const BRIGHT_LEVEL = 150;
const DARK_LEVEL = 45;
const DARK_RADIUS = 2;
const MIN_DARK_SHARE = 0.68;
const MIN_GAP_SHARE = 0.25;
const MIN_TEXT = 20;
const MIN_CELL_CHANGE = 25;
const MIN_CHANGED_CELLS = 12;
const MIN_CHANGED_SHARE = 0.1;
const GOLD_DIFFERENCE = 25;
const BRIGHTNESS_STEPS = 16;
const MIN_CONTRAST = 70;
const TEXT_MARGIN = 2;

// Small copy of a picture, good enough to notice that something has changed
export type Fingerprint = Uint8Array;

type PixelTest = (red: number, green: number, blue: number) => boolean;

const isBright: PixelTest = (red, green, blue) =>
  red >= BRIGHT_LEVEL || green >= BRIGHT_LEVEL || blue >= BRIGHT_LEVEL;
const isDark: PixelTest = (red, green, blue) =>
  red < DARK_LEVEL && green < DARK_LEVEL && blue < DARK_LEVEL;

const getBrightness = (red: number, green: number, blue: number) =>
  0.3 * red + 0.59 * green + 0.11 * blue;

// Number of the cell for every x or y
const getCells = (length: number) =>
  Uint8Array.from({ length }, (_, position) => Math.floor((position * SIZE) / length));

// Average brightness of every cell
export function getFingerprint({ data, width, height }: Picture): Fingerprint {
  const sums = new Float32Array(SIZE * SIZE);
  const counts = new Uint32Array(SIZE * SIZE);
  const columns = getCells(width);
  const rows = getCells(height);

  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 3) {
      const cell = rows[y] * SIZE + columns[x];
      sums[cell] += getBrightness(data[i], data[i + 1], data[i + 2]);
      counts[cell] += 1;
    }
  }
  return Uint8Array.from(sums, (sum, cell) => sum / Math.max(1, counts[cell]));
}

export function isSameImage(a: Fingerprint, b: Fingerprint): boolean {
  const difference = a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0);
  return difference / a.length < 1.5;
}

// Share of dark pixels around a cell, everything outside the picture counts as light
function getDarkShare(cell: number, dark: Float32Array) {
  const column = cell % SIZE;
  const row = Math.floor(cell / SIZE);
  let sum = 0;
  let count = 0;
  for (let y = row - DARK_RADIUS; y <= row + DARK_RADIUS; y++) {
    for (let x = column - DARK_RADIUS; x <= column + DARK_RADIUS; x++) {
      const isInside = x >= 0 && x < SIZE && y >= 0 && y < SIZE;
      if (isInside) sum += dark[y * SIZE + x];
      count += 1;
    }
  }
  return sum / count;
}

// Divides the picture into cells and counts the matching pixels in each of them
function getShares({ data, width, height }: Picture, test: PixelTest): Float32Array {
  const shares = new Float32Array(SIZE * SIZE);
  const cellArea = (width * height) / (SIZE * SIZE);
  const columns = getCells(width);
  const rows = getCells(height);

  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 3) {
      if (!test(data[i], data[i + 1], data[i + 2])) continue;
      shares[rows[y] * SIZE + columns[x]] += 1 / cellArea;
    }
  }
  return shares;
}

const toByte = (share: number) => Math.min(255, Math.round(share * 255));

// Counts only text on a dark window, so movement in the game around it does not matter
export function getWindowFingerprint(picture: Picture): Fingerprint {
  const text = getShares(picture, isBright);
  const dark = getShares(picture, isDark);

  // Letters are thin, so there is always something dark between and around them
  const isLetter = (cell: number) =>
    dark[cell] >= MIN_GAP_SHARE && getDarkShare(cell, dark) >= MIN_DARK_SHARE;

  return Uint8Array.from(text, (share, cell) => (share > 0 && isLetter(cell) ? toByte(share) : 0));
}

// Counts everything that stands out from the most common brightness, light or dark
export function getPageFingerprint(picture: Picture): Fingerprint {
  const { data } = picture;
  const histogram = new Uint32Array(BRIGHTNESS_STEPS);
  for (let i = 0; i < data.length; i += 3) {
    const brightness = getBrightness(data[i], data[i + 1], data[i + 2]);
    histogram[Math.floor((brightness * BRIGHTNESS_STEPS) / 256)] += 1;
  }
  const step = histogram.indexOf(Math.max(...histogram));
  const background = ((step + 0.5) * 256) / BRIGHTNESS_STEPS;

  const text = getShares(
    picture,
    (red, green, blue) => Math.abs(getBrightness(red, green, blue) - background) >= MIN_CONTRAST,
  );
  return Uint8Array.from(text, toByte);
}

const countText = (fingerprint: Fingerprint) => fingerprint.filter((value) => value > 0).length;

export function hasText(fingerprint: Fingerprint): boolean {
  return countText(fingerprint) >= MIN_TEXT;
}

export function isSameText(a: Fingerprint, b: Fingerprint): boolean {
  const changed = a.filter((value, cell) => Math.abs(value - b[cell]) > MIN_CELL_CHANGE).length;
  const allowed = Math.max(countText(a), countText(b)) * MIN_CHANGED_SHARE;
  return changed <= Math.max(MIN_CHANGED_CELLS, allowed);
}

// Cuts out the text of a dark window and paints the rest black. Stones and leaves behind the window
// look like letters, and reading them takes longer than the text itself.
export function isolateText(picture: Picture, fingerprint: Fingerprint): Picture {
  const columns = getCells(picture.width);
  const rows = getCells(picture.height);
  const isText = (column: number, row: number) =>
    column >= 0 && column < SIZE && fingerprint[row * SIZE + column] > 0;

  const nearText = new Uint8Array(SIZE * SIZE);
  for (let cell = 0; cell < nearText.length; cell++) {
    for (let y = -TEXT_MARGIN; y <= TEXT_MARGIN; y++) {
      for (let x = -TEXT_MARGIN; x <= TEXT_MARGIN; x++) {
        if (isText((cell % SIZE) + x, Math.floor(cell / SIZE) + y)) nearText[cell] = 1;
      }
    }
  }

  const hasColumn = (column: number) => nearText.some((near, i) => near && i % SIZE === column);
  const hasRow = (row: number) => nearText.subarray(row * SIZE, (row + 1) * SIZE).includes(1);
  const left = columns.findIndex(hasColumn);
  const top = rows.findIndex(hasRow);
  if (left < 0) return picture;

  const width = columns.findLastIndex(hasColumn) + 1 - left;
  const height = rows.findLastIndex(hasRow) + 1 - top;
  const data = new Uint8Array(width * height * 3);
  for (let y = 0, to = 0; y < height; y++) {
    for (let x = 0; x < width; x++, to += 3) {
      if (!nearText[rows[top + y] * SIZE + columns[left + x]]) continue;
      const from = ((top + y) * picture.width + left + x) * 3;
      data.set(picture.data.subarray(from, from + 3), to);
    }
  }
  return { data, width, height };
}

export function findGoldLines({ data, width }: Picture, lines: TextLine[]): Set<TextLine> {
  return new Set(
    lines.filter((line) => {
      let count = 0;
      let difference = 0;
      for (let y = Math.floor(line.top); y < line.bottom; y++) {
        for (let x = Math.floor(line.left); x < line.right; x++) {
          const i = (y * width + x) * 3;
          if (!isBright(data[i], data[i + 1], data[i + 2])) continue;
          count += 1;
          difference += data[i] - data[i + 2];
        }
      }
      return count > 0 && difference / count >= GOLD_DIFFERENCE;
    }),
  );
}
