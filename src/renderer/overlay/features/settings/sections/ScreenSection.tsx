import { Button } from '../../../components/Button';
import { Hint } from '../../../components/Hint';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { api } from '../../../lib/api';
import { RegionField } from '../fields/RegionField';
import { SettingCheckbox } from '../fields/SettingCheckbox';
import { SettingSlider } from '../fields/SettingSlider';
import { GAME_SCREENS } from '../gameScreens';

export function ScreenSection() {
  const t = useT();
  const { game } = useSettings().settings;
  const { title, regions, hint, autoLabel } = GAME_SCREENS[game];

  return (
    <Section title={t(title)}>
      {regions.map(([name, label]) => (
        <RegionField key={name} name={name} label={t(label)} />
      ))}
      <Hint>{t(hint)}</Hint>
      <SettingCheckbox name="autoQuest" label={autoLabel} />
      <SettingSlider
        name="autoInterval"
        label="settings.autoInterval"
        min={1}
        max={10}
        step={1}
        format={(n) => t('settings.seconds', { n })}
      />
      {game === 'eq2' && <Button onClick={() => api.forgetQuests()}>{t('settings.forget')}</Button>}
    </Section>
  );
}
