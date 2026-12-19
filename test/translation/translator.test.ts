import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getErrorMessage, getT } from '#shared/i18n';
import type { Language } from '#shared/languages';
import type { Engine } from '#shared/settings';
import { TranslationCache } from '../../src/main/translation/cache';
import { LocalModel } from '../../src/main/translation/engines/localModel';
import { OllamaClient } from '../../src/main/translation/engines/ollama';
import type { People } from '../../src/main/translation/frame';
import { Translator } from '../../src/main/translation/translator';

const t = getT('en');
const PEOPLE: People = { speaker: 'male', listener: 'male' };

class FakeLocalModel extends LocalModel {
  inputs: string[] = [];

  constructor(private translations: Record<string, string> = {}) {
    super('', () => {});
  }

  async translate(text: string) {
    this.inputs.push(text);
    return this.translations[text] ?? `[${text}]`;
  }
}

let baseUrl: string;
let requests: { model: string; options: object; messages: { content: string }[] }[] = [];

const server = http.createServer(async (req, res) => {
  const chunks = await req.toArray();
  const body = JSON.parse(Buffer.concat(chunks).toString());
  requests.push(body);

  if (body.model === 'missing') {
    res.writeHead(404).end('{}');
    return;
  }
  if (req.url === '/api/pull') {
    res.write('{"status":"pulling","total":200,"completed":100}\n');
    res.end(body.model === 'interrupted' ? '' : '{"status":"success"}\n');
    return;
  }
  res.end(JSON.stringify({ message: { content: ' Привет. \n' } }));
});

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
});

beforeEach(() => {
  requests = [];
});

interface Options {
  model?: string;
  gpu?: boolean;
  lang?: Language;
  glossary?: string;
  engine?: Engine;
  url?: string;
  localModel?: FakeLocalModel;
}

function setup({
  model = 'test',
  gpu = false,
  lang = 'ru',
  url = baseUrl,
  glossary = '',
  engine = 'ollama',
  localModel = new FakeLocalModel({ 'Hi.': 'Привет!' }),
}: Options = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'questlingo-translator-'));

  const statuses: string[] = [];
  const translator = new Translator({
    settings: {
      lang,
      engine,
      glossary: { [lang]: glossary },
      ollamaModel: model,
      ollamaGpu: gpu,
    },
    cache: new TranslationCache(path.join(dataDir, 'translations.json')),
    setStatus: (key, params, error) => {
      statuses.push(t(key, error ? { error: getErrorMessage(error, t) } : params));
    },
    localModel,
    ollama: new OllamaClient(url),
    isWord: () => true,
  });
  return { translator, statuses };
}

describe('Translator with Ollama', () => {
  it('caches translations', async () => {
    const { translator } = setup();
    expect(await translator.translate('Hi.', PEOPLE)).toBe('Привет.');
    expect(await translator.translate('Hi.', PEOPLE)).toBe('Привет.');
    expect(requests).toHaveLength(1);
  });

  it('runs on the CPU unless the GPU is enabled', async () => {
    await setup().translator.translate('Hi.', PEOPLE);
    await setup({ gpu: true }).translator.translate('Hi.', PEOPLE);
    expect(requests[0].options).toHaveProperty('num_gpu', 0);
    expect(requests[1].options).not.toHaveProperty('num_gpu');
  });

  it('asks for the selected language', async () => {
    await setup({ lang: 'pl' }).translator.translate('Hi.', PEOPLE);
    const { content } = requests[0].messages[0];
    expect(content).toContain('English (en) to Polish (pl)');
    expect(content).toMatch(/:\n\n\nHi\.$/);
  });

  it('falls back to the local model when Ollama is not running', async () => {
    const { translator, statuses } = setup({ url: 'http://127.0.0.1:1' });
    expect(await translator.translate('Hi.', PEOPLE)).toBe('Привет!');
    expect(statuses.at(-1)).toContain('not running');
  });

  it('falls back to the local model when the Ollama model is missing', async () => {
    const { translator, statuses } = setup({ model: 'missing', lang: 'pl' });
    expect(await translator.translate('Hi.', PEOPLE)).toBe('Привет!');
    expect(statuses.at(-1)).toContain('not downloaded');
  });

  it('reports download progress', async () => {
    const { translator, statuses } = setup();
    await translator.downloadModel();
    expect(statuses).toContain('Downloading translation: test 50%');
  });

  it('reports an interrupted download', async () => {
    const { translator, statuses } = setup({ model: 'interrupted' });
    await translator.downloadModel();
    expect(statuses.at(-1)).toContain(t('error.pullCut'));
  });
});

describe('Translator with the local model', () => {
  function setupLocal(translations: Record<string, string>, glossary = '') {
    const localModel = new FakeLocalModel(translations);
    const { translator } = setup({ engine: 'local', localModel, glossary });
    return { translator, localModel };
  }

  it('tells the model who speaks to whom', async () => {
    const { translator } = setupLocal({
      'Anna said: "Bob, I know you."': 'Анна сказала: «Боб, я узнала тебя».',
    });
    const people: People = { speaker: 'female', listener: 'male' };
    expect(await translator.translate('I know ye.', people)).toBe('Я узнала тебя.');
  });

  it('tries again when the translation is formal', async () => {
    const { translator, localModel } = setupLocal({
      'Ben said: "Bob, wait here!"': 'Бен сказал: «Боб, ждите здесь!»',
      'Ben said to his son: "Bob, wait here!"': 'Бен сказал сыну: «Боб, жди здесь!»',
    });
    expect(await translator.translate('Wait here!', PEOPLE)).toBe('Жди здесь!');
    expect(localModel.inputs).toHaveLength(2);
  });

  it('takes the meaning of a pronoun from the previous sentence', async () => {
    const { translator } = setupLocal({
      'Ben said: "Bob, take this map."': 'Бен сказал: «Боб, возьми эту карту».',
      'Ben said: "Bob, take this map - keep it safe."':
        'Бен сказал: «Боб, возьми эту карту - береги ее».',
    });
    expect(await translator.translate('Take this map. Keep it safe.', PEOPLE)).toBe(
      'Возьми эту карту. Береги ее.',
    );
  });

  it('translates the bare sentence when nothing else works', async () => {
    const { translator } = setupLocal({ 'Wait here!': 'Жди здесь!' });
    expect(await translator.translate('Wait here!', PEOPLE)).toBe('Жди здесь!');
  });

  it('keeps gestures and remarks apart from the speech', async () => {
    const { translator } = setupLocal({
      'He sighs.': 'Он вздыхает.',
      'Ben said: "Bob, wait here!"': 'Бен сказал: «Боб, жди здесь!»',
      'Ben said: "Bob, leave."': 'Бен сказал: «Боб, уйди».',
    });
    expect(await translator.translate('*sighs* Wait here!', PEOPLE)).toBe('*вздыхает* Жди здесь!');
    expect(await translator.translate('(Leave) *hic* Wait here!', PEOPLE)).toBe(
      '(Уйди) Жди здесь!',
    );
    expect(await translator.translate('(Wait here!)', PEOPLE)).toBe('(Жди здесь!)');
  });

  it('inserts glossary names into the translation', async () => {
    const { translator } = setupLocal(
      { 'Ben said: "Bob, ask XQ1."': 'Бен сказал: «Боб, спроси XQ1».' },
      'Guard Bo = Стражника Бо',
    );
    expect(await translator.translate('Ask Guard Bo.', PEOPLE)).toBe('Спроси Стражника Бо.');
  });

  it('translates again without the glossary when a name is lost', async () => {
    const { translator } = setup({ glossary: 'Guard Bo = Стражник Бо' });
    expect(await translator.translate('Ask Guard Bo.', PEOPLE)).toBe('Привет.');
    expect(requests.map(({ messages }) => messages[0].content.split('\n').at(-1))).toEqual([
      'Ask XQ1.',
      'Ask Guard Bo.',
    ]);
  });
});
