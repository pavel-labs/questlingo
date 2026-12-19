import type { Game } from '#shared/games';
import type { TranslationKey } from '#shared/i18n';
import type { RegionName } from '#shared/regions';

interface GameScreen {
  title: TranslationKey;
  regions: [name: RegionName, label: TranslationKey][];
  hint: TranslationKey;
  autoLabel: TranslationKey;
}

// What has to be selected on the screen for every game
export const GAME_SCREENS: Record<Game, GameScreen> = {
  eq2: {
    title: 'settings.quests',
    regions: [
      ['eq2.journal', 'settings.journal'],
      ['eq2.offer', 'settings.offer'],
    ],
    hint: 'settings.regionHint',
    autoLabel: 'settings.autoQuest',
  },
  ddo: {
    title: 'settings.screen',
    regions: [
      ['ddo.dialog', 'settings.dialog'],
      ['ddo.chat', 'settings.chat'],
      ['ddo.journal', 'settings.journal'],
    ],
    hint: 'settings.ddoHint',
    autoLabel: 'settings.autoDialog',
  },
  other: {
    title: 'settings.screen',
    regions: [
      ['other.dialog', 'settings.otherDialog'],
      ['other.name', 'settings.otherName'],
      ['other.journal', 'settings.journal'],
    ],
    hint: 'settings.otherHint',
    autoLabel: 'settings.autoText',
  },
};
