import { Section } from '../components/fields';
import { useSettings, useT } from '../settingsContext';

interface Props {
  name: 'glossary' | 'corrections';
}

// A list of "word = translation", every language has its own
export function WordListSection({ name }: Props) {
  const t = useT();
  const { settings, update } = useSettings();
  const { lang } = settings;

  return (
    <Section title={t(`settings.${name}`)}>
      <label className="hint" htmlFor={name}>
        {t(`settings.${name}Hint`)}
      </label>
      <textarea
        key={lang}
        id={name}
        rows={4}
        defaultValue={settings[name][lang]}
        onBlur={(e) => update({ [name]: { ...settings[name], [lang]: e.target.value } })}
      />
    </Section>
  );
}
