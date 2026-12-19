import { useId } from 'react';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import styles from './WordListSection.module.css';

interface Props {
  name: 'glossary' | 'corrections';
}

// A list of "word = translation", every language has its own
export function WordListSection({ name }: Props) {
  const t = useT();
  const id = useId();
  const { settings, update } = useSettings();
  const { lang } = settings;
  const lists = settings[name];

  return (
    <Section title={t(`settings.${name}`)}>
      <label className={styles.hint} htmlFor={id}>
        {t(`settings.${name}Hint`)}
      </label>
      <textarea
        key={lang}
        id={id}
        className={styles.words}
        rows={4}
        defaultValue={lists[lang]}
        onBlur={(event) => update({ [name]: { ...lists, [lang]: event.target.value } })}
      />
    </Section>
  );
}
