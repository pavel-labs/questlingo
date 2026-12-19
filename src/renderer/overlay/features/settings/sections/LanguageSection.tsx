import { UI_LANGUAGES, type UiLanguage } from '#shared/i18n';
import { LANGUAGES, type Language } from '#shared/languages';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { SettingSelect } from '../fields/SettingSelect';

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
  return (
    <Section title={t('settings.languages')}>
      <SettingSelect name="lang" label="settings.targetLang" options={languageOptions} />
      <SettingSelect name="uiLang" label="settings.uiLang" options={uiLanguageOptions} />
    </Section>
  );
}
