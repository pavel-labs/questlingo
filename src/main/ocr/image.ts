import sharp from 'sharp';
import type { Picture } from '../screen/picture';

const SCALE = 3;
const MAX_IMAGE_WIDTH = 4000;
const BACKGROUND_RADIUS = 15;
const BACKGROUND_BLUR = 4;
const BACKGROUND_CONTRAST = 1.3;

interface GreyImage {
  data: Uint8Array;
  width: number;
  height: number;
}

const toSharp = ({ data, width, height }: GreyImage) =>
  sharp(data, { raw: { width, height, channels: 1 } });

// Stretches the brightness to the whole range, the text becomes dark and the background light
function getGreyImage({ data, width, height }: Picture, ignoredShare: number): GreyImage {
  const grey = new Uint8Array(width * height);
  const histogram = new Uint32Array(256);
  let sum = 0;
  for (let i = 0, from = 0; i < grey.length; i++, from += 3) {
    grey[i] = 0.3 * data[from] + 0.59 * data[from + 1] + 0.11 * data[from + 2] + 0.5;
    histogram[grey[i]] += 1;
    sum += grey[i];
  }

  const findLevel = (share: number) => {
    let count = 0;
    return histogram.findIndex((pixels) => (count += pixels) >= grey.length * share);
  };
  const darkest = findLevel(ignoredShare);
  const range = Math.max(1, findLevel(1 - ignoredShare) - darkest);
  const isDark = sum / grey.length < 128;
  const levels = Uint8ClampedArray.from(histogram, (_, level) => {
    const stretched = ((level - darkest) * 255) / range;
    return isDark ? 255 - stretched : stretched;
  });
  return { data: grey.map((level) => levels[level]), width, height };
}

// Keeps only what differs from the background around it, for text right over the game world
async function removeBackground(image: GreyImage): Promise<GreyImage> {
  const background = await toSharp(image)
    .median(BACKGROUND_RADIUS)
    .blur(BACKGROUND_BLUR)
    .toColourspace('b-w')
    .raw()
    .toBuffer();
  const text = Uint8ClampedArray.from(
    image.data,
    (value, i) => 255 - (background[i] - value) * BACKGROUND_CONTRAST,
  );
  return { ...image, data: new Uint8Array(text.buffer) };
}

// Tesseract works best with large dark text on a light background
export async function prepareImage(picture: Picture, hasBackground: boolean, ignoredShare: number) {
  const image = getGreyImage(picture, ignoredShare);
  const width = Math.min(image.width * SCALE, MAX_IMAGE_WIDTH);

  const { data, info } = await toSharp(hasBackground ? await removeBackground(image) : image)
    .resize({ width, kernel: 'cubic' })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });

  // PGM is the simplest format that Tesseract understands, there is nothing to pack and unpack
  const header = Buffer.from(`P5\n${info.width} ${info.height}\n255\n`);
  return { data: Buffer.concat([header, data]), scale: info.width / image.width };
}
