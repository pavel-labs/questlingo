import { Checkbox, Section, Slider } from '../components/fields';
import { formatPercent } from '../components/format';
import { useSettings, useT } from '../settingsContext';

export function ViewSection() {
  const t = useT();
  const { bind } = useSettings();

  return (
    <Section title={t('settings.view')}>
      <Slider label={t('settings.fontSize')} min={12} max={30} step={1} {...bind('fontSize')} />
      <Slider
        label={t('settings.opacity')}
        min={0.3}
        max={1}
        step={0.05}
        format={formatPercent}
        {...bind('opacity')}
      />
      <Checkbox label={t('settings.showOriginal')} {...bind('showOriginal')} />
    </Section>
  );
}
