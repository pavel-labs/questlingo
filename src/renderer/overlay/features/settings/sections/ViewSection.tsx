import { Hint } from '../../../components/Hint';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { formatPercent } from '../../../lib/format';
import { SettingCheckbox } from '../fields/SettingCheckbox';
import { SettingSlider } from '../fields/SettingSlider';

export function ViewSection() {
  const t = useT();
  return (
    <Section title={t('settings.view')}>
      <SettingSlider name="fontSize" label="settings.fontSize" min={12} max={30} step={1} />
      <SettingSlider
        name="opacity"
        label="settings.opacity"
        min={0.3}
        max={1}
        step={0.05}
        format={formatPercent}
      />
      <SettingSlider
        name="idleOpacity"
        label="settings.idleOpacity"
        min={0.1}
        max={1}
        step={0.05}
        format={formatPercent}
      />
      <Hint>{t('settings.idleHint')}</Hint>
      <SettingCheckbox name="showOriginal" label="settings.showOriginal" />
    </Section>
  );
}
