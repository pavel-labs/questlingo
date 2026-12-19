import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { installArchive } from '../../src/main/downloads';
import { getPiperArchive } from '../../src/main/speech/piperModels';
import { synthesize } from '../../src/main/speech/synthesizer';
import { Bergamot } from '../../src/main/translation/bergamot';
import { LocalModel } from '../../src/main/translation/localModel';
import { installModel } from '../../src/main/translation/models';
import { Translator } from '../../src/main/translation/translator';
import { LANGUAGES, type Language } from '../../src/shared';
import { getDefaultNarrator, getPiperVoices } from '../../src/voices';
import { dictionary } from '../dictionary';

const TIMEOUT = 10 * 60 * 1000;

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'questlingo-models-'));
const bergamot = await Bergamot.create();

// Runs the models in this process, there is no worker before the app is built
class DirectModel extends LocalModel {
  constructor() {
    super('', () => {});
  }

  async translate(text: string) {
    return bergamot.translate(text);
  }
}

function createTranslator(lang: Language) {
  const settings = {
    lang,
    engine: 'local',
    glossary: {},
    ollamaModel: '',
    ollamaGpu: false,
  } as const;
  const cacheDir = fs.mkdtempSync(path.join(dataDir, 'cache-'));
  return new Translator(
    cacheDir,
    settings,
    () => {},
    new DirectModel(),
    undefined,
    (word) => dictionary.has(word),
  );
}

const QUEST = 'I was waiting for you, hero! Kill the old drake and bring me its head.';

// What a woman says to a man she knows well
const EXPECTED: Record<Language, RegExp[]> = {
  ru: [/ждала тебя/, /убей .*дракона/i, /принеси мне/],
  pl: [/czekałam na ciebie/i, /zabij .*smoka/i, /przynieś mi/],
  uk: [/чекала на тебе/, /вбий|убий/i, /принеси мені/],
  cs: [/čekala jsem na tebe/i, /zabij .*draka/i, /přines mi/],
  de: [/auf dich gewartet/, /töte .*Drachen/i, /bring mir/],
  es: [/esperándote|esperando/, /mata .*dragón/i, /tráeme/],
  fr: [/t'attendais/, /tue .*dragon/i, /apporte-moi/],
};

describe.each(Object.keys(LANGUAGES) as Language[])('%s', (lang) => {
  it(
    'translates and reads a quest',
    async () => {
      const modelFolder = path.join(dataDir, 'translation', lang);
      await installModel(lang, modelFolder, () => {});
      bergamot.loadModel(modelFolder);

      const translation = await createTranslator(lang).translate(QUEST, {
        speaker: 'female',
        listener: 'male',
      });
      console.log(`${lang}: ${translation}`);
      for (const pattern of EXPECTED[lang]) expect(translation).toMatch(pattern);

      for (const voice of new Set([getPiperVoices(lang)[0], getDefaultNarrator(lang)])) {
        const { model, speakerId } = voice;
        const folder = path.join(dataDir, 'voices', model);
        await installArchive(getPiperArchive(model), folder, () => {});

        const speech = synthesize({ folder, model, speakerId, text: translation, speed: 1 });
        expect(speech.samples.length / speech.sampleRate).toBeGreaterThan(1);

        const addedWords = path.join(folder, 'espeak-ng-data', 'ru_dict.added');
        expect(fs.existsSync(addedWords)).toBe(lang === 'ru');
      }
    },
    TIMEOUT,
  );
});

it('translates creatures with the right endings', async () => {
  bergamot.loadModel(path.join(dataDir, 'translation', 'ru'));
  const translation = await createTranslator('ru').translate('I need to kill ten kobolds.', {
    speaker: 'male',
    listener: 'male',
  });
  expect(translation).toContain('десять кобольдов');
});
