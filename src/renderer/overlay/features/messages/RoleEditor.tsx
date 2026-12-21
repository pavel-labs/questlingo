import type { Language } from '#shared/languages';
import { CHARACTERS, type Character } from '#shared/roles';
import { getPiperVoices } from '#shared/voices';
import { Button } from '../../components/Button';
import { Select } from '../../components/Select';
import { useT } from '../../context/I18nContext';
import { useEditing } from '../../lib/useEditing';
import styles from './RoleEditor.module.css';
import { useRole } from './useRole';

const CHARACTER_NAMES = Object.keys(CHARACTERS) as Character[];

interface Props {
  name: string;
  lang: Language;
  onListen: () => void;
}

export function RoleEditor({ name, lang, onListen }: Props) {
  const t = useT();
  const { role, isCustom, change, reset } = useRole(name, lang);
  useEditing();

  const voiceOptions = getPiperVoices(lang).map((voice) => ({
    value: voice.id,
    label: voice.name,
  }));
  const characterOptions = CHARACTER_NAMES.map((character) => ({
    value: character,
    label: t(`character.${character}`),
  }));

  return (
    <div className={styles.editor}>
      <Select
        label={t('role.voice')}
        value={role.voice.id}
        options={voiceOptions}
        onChange={(voiceId) => change({ voiceId })}
      />
      <Select
        label={t('role.character')}
        value={role.character}
        options={characterOptions}
        onChange={(character) => change({ character })}
      />
      <div className={styles.buttons}>
        <Button onClick={onListen}>{t('role.listen')}</Button>
        {isCustom && <Button onClick={reset}>{t('role.reset')}</Button>}
      </div>
    </div>
  );
}
