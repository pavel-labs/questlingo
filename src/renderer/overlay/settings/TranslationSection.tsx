import { api } from '../api';
import { Checkbox, Section, Select, TextField } from '../components/fields';
import { useSettings, useT } from '../settingsContext';

export function TranslationSection() {
  const t = useT();
  const { settings, bind } = useSettings();

  return (
    <Section title={t('settings.translation')}>
      <Select
        label={t('settings.hero')}
        options={[
          { value: 'male', label: t('settings.heroMale') },
          { value: 'female', label: t('settings.heroFemale') },
        ]}
        {...bind('heroGender')}
      />
      <Select
        label={t('settings.engine')}
        options={[
          { value: 'local', label: t('settings.engineLocal') },
          { value: 'ollama', label: t('settings.engineOllama') },
        ]}
        {...bind('engine')}
      />
      {settings.engine === 'ollama' && (
        <>
          <TextField label={t('settings.model')} {...bind('ollamaModel')} />
          <Checkbox label={t('settings.gpu')} {...bind('ollamaGpu')} />
          <button onClick={() => api.pullModel()}>{t('settings.download')}</button>
          <p className="hint">{t('settings.ollamaHint')}</p>
        </>
      )}
    </Section>
  );
}
