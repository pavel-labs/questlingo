import type { Game } from './games';
import type { UiLanguage } from './i18n';
import type { Language } from './languages';
import type { Rect, Region, RegionName } from './regions';
import type { CustomRole } from './roles';
import type { Gender } from './voices';

export type Engine = 'local' | 'ollama';

export type HotkeyName = 'quest' | 'skip' | 'lock' | 'hide';

export interface Settings {
  game: Game;
  folder: string;
  lang: Language;
  uiLang: UiLanguage;
  muted: boolean;
  speakNpc: boolean;
  nearby: boolean;
  autoQuest: boolean;
  autoInterval: number;
  regions: Partial<Record<RegionName, Region>>;
  voice: string;
  questVoice: string;
  rate: number;
  pitch: number;
  volume: number;
  castNpc: boolean;
  roles: Record<string, CustomRole>;
  fontSize: number;
  opacity: number;
  showOriginal: boolean;
  bounds: Rect | null;
  heroGender: Gender;
  engine: Engine;
  ollamaModel: string;
  ollamaGpu: boolean;
  glossary: Partial<Record<Language, string>>;
  corrections: Partial<Record<Language, string>>;
  autoUpdate: boolean;
  hotkeys: Record<HotkeyName, string>;
}

export const DEFAULT_SETTINGS: Settings = {
  game: 'eq2',
  folder: '',
  lang: 'ru',
  uiLang: 'ru',
  muted: false,
  speakNpc: true,
  nearby: false,
  autoQuest: true,
  autoInterval: 2,
  regions: {},
  voice: '',
  questVoice: '',
  rate: 1.1,
  pitch: 1,
  volume: 1,
  castNpc: true,
  roles: {},
  fontSize: 16,
  opacity: 0.92,
  showOriginal: true,
  bounds: null,
  heroGender: 'male',
  engine: 'local',
  ollamaModel: 'translategemma:4b',
  ollamaGpu: false,
  glossary: {},
  corrections: {},
  autoUpdate: true,
  hotkeys: {
    quest: 'Control+Alt+Q',
    skip: 'Control+Alt+S',
    lock: 'Control+Alt+T',
    hide: 'Control+Alt+H',
  },
};
