import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { SettingSelect } from '../fields/SettingSelect';
import { OllamaSettings } from './OllamaSettings';

export function TranslationSection() {
  const t = useT();
  const { engine } = useSettings().settings;

  return (
    <Section title={t('settings.translation')}>
      <SettingSelect
        name="heroGender"
        label="settings.hero"
        options={[
          { value: 'male', label: t('settings.heroMale') },
          { value: 'female', label: t('settings.heroFemale') },
        ]}
      />
      <SettingSelect
        name="engine"
        label="settings.engine"
        options={[
          { value: 'local', label: t('settings.engineLocal') },
          { value: 'ollama', label: t('settings.engineOllama') },
        ]}
      />
      {engine === 'ollama' && <OllamaSettings />}
    </Section>
  );
}
