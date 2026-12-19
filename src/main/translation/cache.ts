import { readJson, writeJson } from '../utils';

const MAX_SIZE = 10_000;
const SAVE_DELAY = 5000;

// Players see the same lines again and again, so translations are kept between launches
export class TranslationCache {
  private translations: Map<string, string>;
  private saveTimer: NodeJS.Timeout | null = null;

  constructor(private file: string) {
    this.translations = new Map(Object.entries(readJson<Record<string, string>>(file, {})));
  }

  async get(key: string, translate: () => Promise<string>): Promise<string> {
    const saved = this.translations.get(key);
    if (saved !== undefined) return saved;

    const translation = await translate();
    this.translations.set(key, translation);
    this.saveTimer ??= setTimeout(() => this.save(), SAVE_DELAY);
    return translation;
  }

  // Writes what has not been written yet
  flush() {
    if (this.saveTimer) this.save();
  }

  private save() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const recent = [...this.translations].slice(-MAX_SIZE);
    writeJson(this.file, Object.fromEntries(recent));
  }
}
