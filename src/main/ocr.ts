import path from 'node:path';
import sharp, { type Sharp } from 'sharp';
import { createWorker, PSM, type Worker } from 'tesseract.js';
import { joinLines, mergeSplitSentences } from '../text';
import { getDictionary } from './spelling/dictionary';
import { GAME_WORDS } from './spelling/gameWords';
import { Speller } from './spelling/spelling';

const MIN_LINE_CONFIDENCE = 50;
const MAX_IMAGE_WIDTH = 4000;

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
  await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO });
  return worker;
}

function getWorker() {
  workerPromise ??= startWorker().catch((error) => {
    workerPromise = null;
    throw error;
  });
  return workerPromise;
}

// Keeps only what differs from the background around it, for text right over the game world
async function removeBackground(image: Sharp) {
  const { data, info } = await image.clone().raw().toBuffer({ resolveWithObject: true });
  const background = await image
    .clone()
    .median(BACKGROUND_RADIUS)
    .blur(BACKGROUND_BLUR)
    .raw()
    .toBuffer();
  const text = Uint8ClampedArray.from(
    data as Uint8Array,
    (value, i) => 255 - (background[i] - value) * BACKGROUND_CONTRAST,
  );
  return sharp(text, { raw: { width: info.width, height: info.height, channels: 1 } });
}

// Tesseract works best with large dark text on a light background
async function prepareImage(png: Buffer, hasBackground: boolean) {
  const { width = 0 } = await sharp(png).metadata();
  const { channels } = await sharp(png).greyscale().stats();
  const isDark = channels[0].mean < 128;

  const image = sharp(png).removeAlpha().greyscale().negate(isDark);
  const scaledWidth = Math.min(width * 3, MAX_IMAGE_WIDTH);

  const data = await (hasBackground ? await removeBackground(image) : image)
    .resize({ width: scaledWidth, kernel: 'cubic' })
    .normalise()
    .png()
    .toBuffer();
  return { data, scale: scaledWidth / width };
}

async function recognizeLines(png: Buffer, hasBackground: boolean): Promise<TextLine[]> {
  const worker = await getWorker();
  const image = await prepareImage(png, hasBackground);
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

export async function readLines(png: Buffer): Promise<TextLine[]> {
  const speller = getSpeller();
  let lines = await recognizeLines(png, false);

  if (lines.length > 0 && getConfidence(lines) < GOOD_CONFIDENCE) {
    const others = await recognizeLines(png, true);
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

export async function recognize(png: Buffer): Promise<OcrResult> {
  const lines = await readLines(png);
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
