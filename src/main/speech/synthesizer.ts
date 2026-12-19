import path from 'node:path';
// @ts-expect-error the package has no type definitions
import sherpa from 'sherpa-onnx-node';
import type { Language } from '#shared/languages';
import type { Speech } from '#shared/messages';
import { getSpokenText } from './pronunciation/spokenText';
import { addStressedWords } from './pronunciation/stress';

interface OfflineTts {
  generate(options: {
    text: string;
    enableExternalBuffer: boolean;
    generationConfig: { sid: number; speed: number; silenceScale: number };
  }): Speech;
}

export interface SynthesisOptions {
  folder: string;
  model: string;
  speakerId: number;
  text: string;
  speed: number;
}

// The engine never frees the memory of a voice, only the end of the process does
const engines = new Map<string, OfflineTts>();

const getLanguage = (model: string) => model.slice(0, 2) as Language;

function createEngine(folder: string, model: string): OfflineTts {
  const dataDir = path.join(folder, 'espeak-ng-data');
  if (getLanguage(model) === 'ru') {
    try {
      addStressedWords(dataDir);
    } catch (error) {
      console.error(error);
    }
  }
  return new sherpa.OfflineTts({
    model: {
      vits: {
        model: path.join(folder, `${model}.onnx`),
        tokens: path.join(folder, 'tokens.txt'),
        dataDir,
      },
      numThreads: 2,
    },
  });
}

export function synthesize({ folder, model, speakerId, text, speed }: SynthesisOptions): Speech {
  const engine = engines.get(model) ?? createEngine(folder, model);
  engines.set(model, engine);

  return engine.generate({
    text: getSpokenText(text, getLanguage(model)),
    // Electron does not allow buffers that live outside the V8 heap
    enableExternalBuffer: false,
    // By default the engine cuts the pauses at commas to a fifth
    generationConfig: { sid: speakerId, speed, silenceScale: 1 },
  });
}
