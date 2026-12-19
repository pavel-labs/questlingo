import type { SetStatus } from '../../status';
import type { TranslationCache } from '../cache';
import type { TranslationEngine, TranslationSettings } from '../engine';
import { translateWithGlossary } from '../glossary';
import type { OllamaClient } from './ollama';

// Large models understand the whole paragraph without any help
export class OllamaEngine implements TranslationEngine {
  constructor(
    private settings: TranslationSettings,
    private cache: TranslationCache,
    private client: OllamaClient,
    private setStatus: SetStatus,
  ) {}

  async prepare() {
    this.setStatus('status.loadingOllama');
    await this.client.warmUp(this.model);
    this.setStatus('status.readyOllama');
  }

  translate(text: string) {
    const { lang, glossary } = this.settings;
    const { model } = this;
    return translateWithGlossary(text, glossary[lang], (input) =>
      this.cache.get(`[${lang} ${model.name}] ${input}`, () =>
        this.client.translate(input, lang, model),
      ),
    );
  }

  async download() {
    const { name } = this.model;
    this.setStatus('status.downloading', { name, n: 0 });
    await this.client.pull(name, (n) => this.setStatus('status.downloading', { name, n }));
  }

  stop() {}

  private get model() {
    return { name: this.settings.ollamaModel, gpu: this.settings.ollamaGpu };
  }
}
