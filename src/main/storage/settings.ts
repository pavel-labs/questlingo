import { UI_LANGUAGES, type UiLanguage } from '#shared/i18n';
import { LANGUAGES, type Language } from '#shared/languages';
import { type Region } from '#shared/regions';
import { DEFAULT_SETTINGS, type Settings } from '#shared/settings';
import { readJson, writeJson } from '../utils';

type SavedSettings = Partial<Omit<Settings, 'corrections'>> & {
  // moved to regions in 0.6
  journal?: Region | null;
  offer?: Region | null;
  // a plain string in 0.3
  corrections?: string | Settings['corrections'];
};

export function getDefaultLanguages(locale: string) {
  const code = locale.slice(0, 2).toLowerCase();
  const lang: Language = code in LANGUAGES ? (code as Language) : 'ru';
  const uiLang: UiLanguage = code in UI_LANGUAGES ? (code as UiLanguage) : 'en';
  return { lang, uiLang };
}

export function mergeSettings(saved: SavedSettings | null, locale: string): Settings {
  const defaults = structuredClone(DEFAULT_SETTINGS);
  if (!saved) return { ...defaults, ...getDefaultLanguages(locale) };

  const { lang = defaults.lang, uiLang = defaults.uiLang } = saved;
  const { corrections = {}, hotkeys, journal, offer, regions, ...rest } = saved;
  return {
    ...defaults,
    ...rest,
    lang: lang in LANGUAGES ? lang : getDefaultLanguages(locale).lang,
    uiLang: uiLang in UI_LANGUAGES ? uiLang : getDefaultLanguages(locale).uiLang,
    regions: {
      ...(journal && { 'eq2.journal': journal }),
      ...(offer && { 'eq2.offer': offer }),
      ...regions,
    },
    hotkeys: { ...defaults.hotkeys, ...hotkeys },
    corrections: typeof corrections === 'string' ? { ru: corrections } : corrections,
  };
}

const KEPT_ON_RESET: (keyof Settings)[] = [
  'game',
  'folder',
  'lang',
  'uiLang',
  'regions',
  'heroGender',
  'glossary',
  'corrections',
  'roles',
  'bounds',
];

type Listener = () => void;

// Saves the settings and tells the parts of the app what has changed
export class SettingsStore {
  readonly settings: Settings;
  private listeners: ((patch: Partial<Settings>) => void)[] = [];

  constructor(
    private file: string,
    locale: string,
  ) {
    this.settings = mergeSettings(readJson(file, null), locale);
  }

  onChange(keys: (keyof Settings)[], listener: Listener) {
    this.listeners.push((patch) => {
      if (keys.some((key) => key in patch)) listener();
    });
  }

  onAnyChange(listener: Listener) {
    this.listeners.push(listener);
  }

  update(patch: Partial<Settings>) {
    Object.assign(this.settings, patch);
    writeJson(this.file, this.settings);
    for (const notify of this.listeners) notify(patch);
  }

  reset() {
    const kept = Object.fromEntries(KEPT_ON_RESET.map((key) => [key, this.settings[key]]));
    this.update({ ...structuredClone(DEFAULT_SETTINGS), ...kept });
  }
}
