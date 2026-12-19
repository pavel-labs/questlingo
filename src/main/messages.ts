import type { Message, MessageSource } from '#shared/messages';
import { getGender } from '#shared/roles';
import type { Settings } from '#shared/settings';
import type { SetStatus } from './status';
import { applyCorrections } from './translation/corrections';
import type { People } from './translation/frame';
import type { Translator } from './translation/translator';

// Returns false when the text was shown without a translation
export type ShowMessage = (
  source: MessageSource,
  paragraphs: string[],
  replies?: string[],
) => Promise<boolean>;

interface MessagesOptions {
  settings: Settings;
  translator: Translator;
  setStatus: SetStatus;
  onMessage: (message: Message) => void;
}

// Translates what the games say, one message after another
export class Messages {
  private nextId = 1;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private options: MessagesOptions) {}

  show: ShowMessage = (source, paragraphs, replies = []) => {
    const result = this.queue.then(() => this.translate(source, paragraphs, replies));
    this.queue = result;
    return result;
  };

  private async translate(source: MessageSource, paragraphs: string[], replies: string[]) {
    const { lang, heroGender: hero, roles } = this.options.settings;
    // The journal is written by the hero
    const speaker = source.kind === 'quest' ? hero : getGender(source.speaker, lang, roles);

    const translated = await this.translateParagraphs(paragraphs, { speaker, listener: hero });
    const translatedReplies =
      translated && (await this.translateParagraphs(replies, { speaker: hero, listener: speaker }));

    this.options.onMessage({
      ...source,
      id: this.nextId++,
      text: paragraphs.join('\n'),
      lang,
      translation: translated && translated.join('\n'),
      replies: translatedReplies ?? replies,
    });
    return translated !== null;
  }

  private async translateParagraphs(paragraphs: string[], people: People) {
    const { settings, translator, setStatus } = this.options;
    const corrections = settings.corrections[settings.lang] ?? '';
    try {
      const translated: string[] = [];
      for (const paragraph of paragraphs) {
        const translation = await translator.translate(paragraph, people);
        translated.push(applyCorrections(translation, corrections));
      }
      return translated;
    } catch (error) {
      setStatus('status.translateError', {}, error);
      return null;
    }
  }
}
