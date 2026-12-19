import type { Language } from '#shared/languages';
import { splitSentences } from '#shared/sentences';
import { describeGesture, formatGesture, formatRemark, splitAside, type Aside } from '../asides';
import type { TranslationCache } from '../cache';
import type { TranslationEngine, TranslationSettings } from '../engine';
import { toModernEnglish } from '../english/dialect';
import { explainIdioms } from '../english/idioms';
import { simplifyTitles } from '../english/titles';
import { swapCreature } from '../fantasy/creatures';
import { correctFantasyWords, replaceFantasyWords } from '../fantasy/fantasy';
import { addContext, getFrames, isFormal, removeContext, removeFrame, type People } from '../frame';
import { translateWithGlossary } from '../glossary';
import { transliterateNames } from '../russian/transliterate';
import { correctForms } from '../russian/verbForms';
import type { LocalModel } from './localModel';

type Translate = (text: string) => Promise<string>;

function simplify(sentence: string, lang: Language) {
  return replaceFantasyWords(simplifyTitles(explainIdioms(toModernEnglish(sentence))), lang);
}

// Small models need a lot of help: the text is simplified, every sentence gets a context, and known
// mistakes are corrected afterwards
export class LocalEngine implements TranslationEngine {
  constructor(
    private settings: TranslationSettings,
    private cache: TranslationCache,
    private model: LocalModel,
    private isWord: (word: string) => boolean,
  ) {}

  async prepare() {
    await this.model.load(this.settings.lang);
  }

  async translate(text: string, people: People): Promise<string> {
    const { lang } = this.settings;
    const [, remark] = text.match(/^\(([^()]+)\)$/s) ?? [];
    if (remark) return `(${await this.translate(remark, people)})`;

    const translated: string[] = [];
    let previous = '';
    for (const sentence of splitSentences(text)) {
      const { aside, speech } = splitAside(sentence);
      if (aside) translated.push((await this.translateAside(aside, lang, people)) ?? '');
      if (!speech) continue;

      const translation = await translateWithGlossary(
        speech,
        this.settings.glossary[lang],
        (input) => this.translateSentence(input, previous, lang, people),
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
    return this.cache.get(`[${lang}] ${text}`, () => this.model.translate(text, lang));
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

  stop() {
    this.model.stop();
  }
}
