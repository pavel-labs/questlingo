import type { Game } from '#shared/games';
import type { TranslationKey } from '#shared/i18n';
import type { RegionName } from '#shared/regions';
import { api } from '../api';
import { Checkbox, Section, Slider } from '../components/fields';
import { useSettings, useT } from '../settingsContext';
import { RegionField } from './RegionField';

const REGIONS: Record<Game, [RegionName, TranslationKey][]> = {
  eq2: [
    ['eq2.journal', 'settings.journal'],
    ['eq2.offer', 'settings.offer'],
  ],
  ddo: [
    ['ddo.dialog', 'settings.dialog'],
    ['ddo.chat', 'settings.chat'],
    ['ddo.journal', 'settings.journal'],
  ],
  other: [
    ['other.dialog', 'settings.otherDialog'],
    ['other.name', 'settings.otherName'],
    ['other.journal', 'settings.journal'],
  ],
};

const HINTS: Record<Game, TranslationKey> = {
  eq2: 'settings.regionHint',
  ddo: 'settings.ddoHint',
  other: 'settings.otherHint',
};

const AUTO_LABELS: Record<Game, TranslationKey> = {
  eq2: 'settings.autoQuest',
  ddo: 'settings.autoDialog',
  other: 'settings.autoText',
};

export function ScreenSection() {
  const t = useT();
  const { settings, bind } = useSettings();
  const { game } = settings;
  const isEq2 = game === 'eq2';

  return (
    <Section title={t(isEq2 ? 'settings.quests' : 'settings.screen')}>
      {REGIONS[game].map(([name, label]) => (
        <RegionField key={name} name={name} label={t(label)} selected={!!settings.regions[name]} />
      ))}
      <p className="hint">{t(HINTS[game])}</p>
      <Checkbox label={t(AUTO_LABELS[game])} {...bind('autoQuest')} />
      <Slider
        label={t('settings.autoInterval')}
        min={1}
        max={10}
        step={1}
        format={(n) => t('settings.seconds', { n })}
        {...bind('autoInterval')}
      />
      {isEq2 && <button onClick={() => api.forgetQuests()}>{t('settings.forget')}</button>}
    </Section>
  );
}
