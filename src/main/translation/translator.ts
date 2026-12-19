import path from 'node:path';
import type { TranslationKey, TranslationParams } from '../../i18n';
import type { Language, Settings } from '../../shared';
import { splitSentences } from '../../text';
import { getDictionary } from '../spelling/dictionary';
import { readJson, writeJson } from '../utils';
import { describeGesture, formatGesture, formatRemark, splitAside, type Aside } from './asides';
import { swapCreature } from './creatures';
import { toModernEnglish } from './dialect';
import { correctFantasyWords, replaceFantasyWords } from './fantasy';
import { addContext, getFrames, isFormal, removeContext, removeFrame, type People } from './frame';
import { parseGlossary, protectGlossary } from './glossary';
import { explainIdioms } from './idioms';
import { LocalModel } from './localModel';
import { OllamaClient } from './ollama';
import { correctForms } from './russianForms';
import { simplifyTitles } from './titles';
import { transliterateNames } from './transliterate';

type TranslatorSettings = Pick<
  Settings,
  'lang' | 'engine' | 'glossary' | 'ollamaModel' | 'ollamaGpu'
>;
type OnStatus = (key: TranslationKey, params?: TranslationParams, error?: unknown) => void;
type Translate = (text: string) => Promise<string>;

const MAX_CACHE_SIZE = 10_000;
const SAVE_DELAY = 5000;

function simplify(sentence: string, lang: Language) {
  return replaceFantasyWords(simplifyTitles(explainIdioms(toModernEnglish(sentence))), lang);
}

export class Translator {
  private cacheFile: string;
  private cache: Map<string, string>;
  private saveTimer: NodeJS.Timeout | null = null;

  constructor(
    dataDir: string,
    private settings: TranslatorSettings,
    private onStatus: OnStatus,
    private localModel = new LocalModel(path.join(dataDir, 'translation'), onStatus),
    private ollama = new OllamaClient(),
    private isWord = (word: string) => getDictionary().has(word),
  ) {
    this.cacheFile = path.join(dataDir, 'translations.json');
    this.cache = new Map(Object.entries(readJson(this.cacheFile, {})));
  }

  async prepare() {
    const { lang, engine } = this.settings;
    if (engine === 'local') {
      await this.localModel.load(lang);
      return;
    }
    this.onStatus('status.loadingOllama');
    await this.ollama.warmUp(this.ollamaModel);
    this.onStatus('status.readyOllama');
  }

  async translate(text: string, people: People): Promise<string> {
    const { lang, engine } = this.settings;
    if (engine === 'local') return this.translateLocally(text, lang, people);

    const model = this.ollamaModel;
    try {
      return await this.translateWithGlossary(text, lang, (input) =>
        this.cached(`[${lang} ${model.name}] ${input}`, () =>
          this.ollama.translate(input, lang, model),
        ),
      );
    } catch (error) {
      const translation = await this.translateLocally(text, lang, people);
      this.onStatus('status.fallback', {}, error);
      return translation;
    }
  }

  async downloadModel() {
    const { name } = this.ollamaModel;
    this.onStatus('status.downloading', { name, n: 0 });
    await this.ollama.pull(name, (n) => this.onStatus('status.downloading', { name, n }));
    await this.prepare();
  }

  stop() {
    if (this.saveTimer) this.saveCache();
    this.localModel.stop();
  }

  private get ollamaModel() {
    return { name: this.settings.ollamaModel, gpu: this.settings.ollamaGpu };
  }

  private async translateLocally(text: string, lang: Language, people: People): Promise<string> {
    const [, remark] = text.match(/^\(([^()]+)\)$/s) ?? [];
    if (remark) return `(${await this.translateLocally(remark, lang, people)})`;

    const translated: string[] = [];
    let previous = '';
    for (const sentence of splitSentences(text)) {
      const { aside, speech } = splitAside(sentence);
      if (aside) translated.push((await this.translateAside(aside, lang, people)) ?? '');
      if (!speech) continue;

      const translation = await this.translateWithGlossary(speech, lang, (input) =>
        this.translateSentence(input, previous, lang, people),
      );
      translated.push(translation);
      previous = speech;
    }
    return translated.filter(Boolean).join(' ');
  }

  private async translateAside({ text, isGesture }: Aside, lang: Language, people: People) {
    if (!isGesture) {
      return formatRemark(await this.translateSentence(`${text}.`, '', lang, people));
    }
    const description = describeGesture(text, people.speaker);
    return description && formatGesture(await this.translatePlain(description, lang));
  }

  private async translateSentence(
    sentence: string,
    previous: string,
    lang: Language,
    people: People,
  ) {
    const text = simplify(sentence, lang);
    const context = previous && simplify(previous, lang);

    const creature = swapCreature(text, lang);
    const translation =
      creature?.restore(await this.translateSpeech(creature.text, context, lang, people)) ??
      (await this.translateSpeech(text, context, lang, people));
    const corrected = transliterateNames(correctFantasyWords(translation, sentence, lang), lang);
    if (lang === 'ru') return correctForms(corrected);
    // French puts a space before these marks
    return lang === 'fr' ? corrected.replace(/(?<=\p{L})(?=[!?])/gu, '\u00a0') : corrected;
  }

  private translatePlain(text: string, lang: Language) {
    return this.cached(`[${lang}] ${text}`, () => this.localModel.translate(text, lang));
  }

  private async translateSpeech(text: string, previous: string, lang: Language, people: People) {
    const translate: Translate = (input) => this.translatePlain(input, lang);

    const translateFramed = async (speech: string) => {
      let formal: string | null = null;
      for (const framed of getFrames(speech, people, this.isWord)) {
        const translation = removeFrame(await translate(framed), speech);
        if (translation && !isFormal(translation, speech, lang)) return translation;
        formal ??= translation;
      }
      return formal;
    };

    const joined = addContext(text, previous, this.isWord);
    const translation = joined && removeContext((await translateFramed(joined)) ?? '');
    if (translation && !isFormal(translation, text, lang)) return translation;

    return (await translateFramed(text)) ?? translate(text);
  }

  private async translateWithGlossary(text: string, lang: Language, translate: Translate) {
    const glossary = parseGlossary(this.settings.glossary[lang] ?? '');
    const names = protectGlossary(text, glossary);
    const translation = names.restore(await translate(names.text));
    return translation ?? translate(text);
  }

  private async cached(key: string, translate: () => Promise<string>) {
    const saved = this.cache.get(key);
    if (saved !== undefined) return saved;

    const translation = await translate();
    this.cache.set(key, translation);
    this.saveTimer ??= setTimeout(() => this.saveCache(), SAVE_DELAY);
    return translation;
  }

  private saveCache() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const entries = [...this.cache].slice(-MAX_CACHE_SIZE);
    writeJson(this.cacheFile, Object.fromEntries(entries));
  }
}
