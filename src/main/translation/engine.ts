import type { Settings } from '#shared/settings';
import type { People } from './frame';

export type TranslationSettings = Pick<
  Settings,
  'lang' | 'engine' | 'glossary' | 'ollamaModel' | 'ollamaGpu'
>;

// A way to translate a paragraph, chosen in the settings
export interface TranslationEngine {
  // Loads the model, so that the first translation does not wait for it
  prepare(): Promise<void>;
  translate(text: string, people: People): Promise<string>;
  stop(): void;
}
