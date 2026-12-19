import { Hint } from '../../../components/Hint';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { SettingCheckbox } from '../fields/SettingCheckbox';

export function UpdateSection({ version }: { version: string }) {
  const t = useT();
  return (
    <Section title={t('settings.updates')}>
      <SettingCheckbox name="autoUpdate" label="settings.autoUpdate" />
      <Hint>{t('settings.version', { version })}</Hint>
    </Section>
  );
}
