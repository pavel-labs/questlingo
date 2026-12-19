import { UI_LANGUAGES, type UiLanguage } from '#shared/i18n';
import { LANGUAGES, type Language } from '#shared/languages';
import { Section, Select } from '../components/fields';
import { useSettings, useT } from '../settingsContext';

const languageOptions = Object.entries(LANGUAGES).map(([code, { name }]) => ({
  value: code as Language,
  label: name,
}));

const uiLanguageOptions = Object.entries(UI_LANGUAGES).map(([code, name]) => ({
  value: code as UiLanguage,
  label: name,
}));

export function LanguageSection() {
  const t = useT();
  const { bind } = useSettings();

  return (
    <Section title={t('settings.languages')}>
      <Select label={t('settings.targetLang')} options={languageOptions} {...bind('lang')} />
      <Select label={t('settings.uiLang')} options={uiLanguageOptions} {...bind('uiLang')} />
    </Section>
  );
}
