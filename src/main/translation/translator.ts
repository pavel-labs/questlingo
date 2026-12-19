import path from 'node:path';
import { getDictionary } from '../spelling/dictionary';
import type { SetStatus } from '../status';
import { TranslationCache } from './cache';
import type { TranslationSettings } from './engine';
import { LocalEngine } from './engines/localEngine';
import { LocalModel } from './engines/localModel';
import { OllamaClient } from './engines/ollama';
import { OllamaEngine } from './engines/ollamaEngine';
import type { People } from './frame';

interface TranslatorOptions {
  settings: TranslationSettings;
  cache: TranslationCache;
  setStatus: SetStatus;
  localModel: LocalModel;
  ollama: OllamaClient;
  isWord: (word: string) => boolean;
}

// Translates with the engine from the settings and falls back to the local one
export class Translator {
  private local: LocalEngine;
  private ollama: OllamaEngine;
  private isDownloading = false;

  constructor(private options: TranslatorOptions) {
    const { settings, cache, setStatus, localModel, ollama, isWord } = options;
    this.local = new LocalEngine(settings, cache, localModel, isWord);
    this.ollama = new OllamaEngine(settings, cache, ollama, setStatus);
  }

  prepare() {
    return this.engine.prepare();
  }

  async translate(text: string, people: People): Promise<string> {
    const { engine, local } = this;
    try {
      return await engine.translate(text, people);
    } catch (error) {
      if (engine === local) throw error;
      const translation = await local.translate(text, people);
      this.options.setStatus('status.fallback', {}, error);
      return translation;
    }
  }

  async downloadModel() {
    if (this.isDownloading) return;
    this.isDownloading = true;
    try {
      await this.ollama.download();
      await this.prepare();
    } catch (error) {
      this.options.setStatus('status.pullError', {}, error);
    } finally {
      this.isDownloading = false;
    }
  }

  stop() {
    this.options.cache.flush();
    this.local.stop();
    this.ollama.stop();
  }

  private get engine() {
    return this.options.settings.engine === 'local' ? this.local : this.ollama;
  }
}

export function createTranslator(
  dataDir: string,
  settings: TranslationSettings,
  setStatus: SetStatus,
) {
  return new Translator({
    settings,
    setStatus,
    cache: new TranslationCache(path.join(dataDir, 'translations.json')),
    localModel: new LocalModel(path.join(dataDir, 'translation'), setStatus),
    ollama: new OllamaClient(),
    isWord: (word) => getDictionary().has(word),
  });
}
