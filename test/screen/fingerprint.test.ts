import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  getPageFingerprint,
  getWindowFingerprint,
  hasText,
  isolateText,
  isSameText,
} from '../../src/main/screen/fingerprint';

const WIDTH = 500;
const HEIGHT = 600;

async function drawPicture(svg: string) {
  const { data, info } = await sharp(Buffer.from(svg))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

function drawStones(shift: number) {
  const stones = [];
  for (let y = -60; y < HEIGHT; y += 30) {
    for (let x = -60; x < WIDTH; x += 44) {
      const color = (x + y) % 3 === 0 ? '#b8a060' : '#7a4a44';
      stones.push(
        `<rect x="${x + shift}" y="${y + shift}" width="40" height="26" fill="${color}"/>`,
      );
    }
  }
  return stones.join('');
}

async function drawGame(shift: number, text?: string) {
  const dialog = text
    ? `<rect x="10" y="10" width="480" height="300" fill="#08080a"/>
       <text x="30" y="80" font-size="18" font-family="sans-serif" fill="#e1c778">${text}</text>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
    <rect width="100%" height="100%" fill="#2a1c1a"/>${drawStones(shift)}${dialog}</svg>`;
  return drawPicture(svg);
}

const getGameFingerprint = async (shift: number, text?: string) =>
  getWindowFingerprint(await drawGame(shift, text));

describe('window fingerprint', () => {
  it('finds text only when the dialog is open', async () => {
    expect(hasText(await getGameFingerprint(0))).toBe(false);
    expect(hasText(await getGameFingerprint(0, 'Will you help me, stranger?'))).toBe(true);
  });

  it('does not react to movement in the game', async () => {
    const first = await getGameFingerprint(0, 'Will you help me, stranger?');
    const second = await getGameFingerprint(3, 'Will you help me, stranger?');
    expect(isSameText(first, second)).toBe(true);
  });

  it('notices another short line', async () => {
    const first = await getGameFingerprint(0, 'Will you help me, stranger?');
    const second = await getGameFingerprint(0, 'Thank you! Hurry.');
    expect(isSameText(first, second)).toBe(false);
  });
});

describe('isolateText', () => {
  it('cuts out the line and removes the game behind it', async () => {
    const picture = await drawGame(0, 'Will you help me, stranger?');
    const { data, width, height } = isolateText(picture, getWindowFingerprint(picture));

    expect(data).toHaveLength(width * height * 3);
    expect(width).toBeLessThan(WIDTH * 0.7);
    expect(height).toBeLessThan(HEIGHT * 0.15);
    expect(Math.max(...data)).toBeGreaterThan(200);
  });

  it('keeps a picture without text', async () => {
    const picture = await drawGame(0);
    expect(isolateText(picture, new Uint8Array(64 * 64))).toBe(picture);
  });
});

describe('page fingerprint', () => {
  async function drawPage(background: string, color: string, text: string) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="110">
      <rect width="100%" height="100%" fill="${background}"/>
      <text x="12" y="40" font-size="18" font-family="sans-serif" fill="${color}">${text}</text></svg>`;
    return getPageFingerprint(await drawPicture(svg));
  }

  it.each([
    ['dark text on parchment', '#d8c49a', '#3a2a18'],
    ['light text on a dark window', '#14161c', '#e8e6df'],
  ])('%s', async (_name, background, color) => {
    const first = await drawPage(background, color, 'Will you help me, stranger?');
    const same = await drawPage(background, color, 'Will you help me, stranger?');
    const other = await drawPage(background, color, 'Thank you! Hurry.');

    expect(hasText(first)).toBe(true);
    expect(isSameText(first, same)).toBe(true);
    expect(isSameText(first, other)).toBe(false);
    expect(hasText(await drawPage(background, color, ''))).toBe(false);
  });
});
