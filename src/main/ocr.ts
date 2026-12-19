import path from 'node:path';
import sharp from 'sharp';
import { createWorker, PSM, type Worker } from 'tesseract.js';
import { joinLines, mergeSplitSentences } from '../text';
import type { Picture } from './picture';
import { getDictionary } from './spelling/dictionary';
import { GAME_WORDS } from './spelling/gameWords';
import { Speller } from './spelling/spelling';

const MIN_LINE_CONFIDENCE = 50;
const SCALE = 3;
const MAX_IMAGE_WIDTH = 4000;
// Share of the darkest and the lightest pixels that do not affect the contrast
const IGNORED_SHARE = 0.005;

// Below this confidence it is worth trying another preparation of the picture
const GOOD_CONFIDENCE = 91;
const MIN_QUALITY_GAIN = 0.02;

const BACKGROUND_RADIUS = 15;
const BACKGROUND_BLUR = 4;
const BACKGROUND_CONTRAST = 1.3;

export interface TextLine {
  text: string;
  confidence: number;
  paragraph: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface OcrResult {
  paragraphs: string[];
  confidence: number;
}

let workerPromise: Promise<Worker> | null = null;
let speller: Speller | null = null;

function getSpeller() {
  speller ??= new Speller(getDictionary(), GAME_WORDS);
  return speller;
}

async function startWorker() {
  const worker = await createWorker('eng', 1, {
    langPath: path.join(import.meta.dirname, 'tessdata'),
    cacheMethod: 'none',
  });
  await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO, user_defined_dpi: '200' });
  return worker;
}

function getWorker() {
  workerPromise ??= startWorker().catch((error) => {
    workerPromise = null;
    throw error;
  });
  return workerPromise;
}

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
async function prepareImage(picture: Picture, hasBackground: boolean, ignoredShare: number) {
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

async function recognizeLines(
  picture: Picture,
  hasBackground: boolean,
  ignoredShare: number,
): Promise<TextLine[]> {
  const [worker, image] = await Promise.all([
    getWorker(),
    prepareImage(picture, hasBackground, ignoredShare),
  ]);
  const { data } = await worker.recognize(image.data, {}, { blocks: true, text: false });

  return (data.blocks ?? [])
    .flatMap((block) => block.paragraphs)
    .flatMap(({ lines }, paragraph) =>
      lines.map(({ text, confidence, bbox }) => ({
        text: text.trim(),
        confidence,
        paragraph,
        left: bbox.x0 / image.scale,
        top: bbox.y0 / image.scale,
        right: bbox.x1 / image.scale,
        bottom: bbox.y1 / image.scale,
      })),
    )
    .filter((line) => line.confidence >= MIN_LINE_CONFIDENCE && /[a-z]{2}/i.test(line.text));
}

const getTexts = (lines: TextLine[]) => lines.map(({ text }) => text);

// Reading starts faster when everything is already loaded
export async function prepareOcr() {
  getSpeller();
  await getWorker();
}

export async function readLines(
  picture: Picture,
  ignoredShare = IGNORED_SHARE,
): Promise<TextLine[]> {
  const speller = getSpeller();
  let lines = await recognizeLines(picture, false, ignoredShare);

  if (lines.length > 0 && getConfidence(lines) < GOOD_CONFIDENCE) {
    const others = await recognizeLines(picture, true, ignoredShare);
    const gain = speller.getQuality(getTexts(others)) - speller.getQuality(getTexts(lines));
    if (gain > MIN_QUALITY_GAIN) lines = others;
  }

  const texts = speller.fixLines(getTexts(lines));
  return lines.map((line, i) => ({ ...line, text: texts[i] }));
}

export function getConfidence(lines: TextLine[]): number {
  const length = lines.reduce((sum, line) => sum + line.text.length, 0);
  const weighted = lines.reduce((sum, line) => sum + line.confidence * line.text.length, 0);
  return length ? weighted / length : 0;
}

export async function recognize(picture: Picture, ignoredShare?: number): Promise<OcrResult> {
  const lines = await readLines(picture, ignoredShare);
  const paragraphs = new Map<number, string[]>();
  for (const { paragraph, text } of lines) {
    paragraphs.set(paragraph, [...(paragraphs.get(paragraph) ?? []), text]);
  }
  return {
    paragraphs: mergeSplitSentences([...paragraphs.values()].map(joinLines).filter(Boolean)),
    confidence: getConfidence(lines),
  };
}

export async function stopOcr() {
  const worker = await workerPromise;
  await worker?.terminate();
}
