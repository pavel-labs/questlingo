import path from 'node:path';
import { createWorker, PSM, type Worker } from 'tesseract.js';
import type { Picture } from '../screen/picture';
import { getDictionary } from '../spelling/dictionary';
import { GAME_WORDS } from '../spelling/gameWords';
import { Speller } from '../spelling/speller';
import { joinLines, mergeSplitSentences } from '../text/format';
import { prepareImage } from './image';

const MIN_LINE_CONFIDENCE = 50;
// Share of the darkest and the lightest pixels that do not affect the contrast
const IGNORED_SHARE = 0.005;

// Below this confidence it is worth trying another preparation of the picture
const GOOD_CONFIDENCE = 91;
const MIN_QUALITY_GAIN = 0.02;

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
let sharedSpeller: Speller | null = null;

function getSpeller() {
  sharedSpeller ??= new Speller(getDictionary(), GAME_WORDS);
  return sharedSpeller;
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
