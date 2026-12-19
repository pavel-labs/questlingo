import type { Language } from '#shared/languages';
import { CHARACTERS, getRole, type Character, type CustomRole } from '#shared/roles';
import { getPiperVoices } from '#shared/voices';
import { Select } from '../components/fields';
import { useSettings, useT } from '../settingsContext';

interface Props {
  name: string;
  lang: Language;
  onListen: () => void;
}

export function RoleEditor({ name, lang, onListen }: Props) {
  const t = useT();
  const { settings, update } = useSettings();
  const { [name]: custom, ...otherRoles } = settings.roles;
  const { voice, character } = getRole(name, lang, settings.roles);

  function change(patch: CustomRole) {
    update({ roles: { ...otherRoles, [name]: { ...custom, ...patch } } });
  }

  return (
    <div className="role">
      <Select
        label={t('role.voice')}
        value={voice.id}
        options={getPiperVoices(lang).map((item) => ({ value: item.id, label: item.name }))}
        onChange={(voiceId) => change({ voiceId })}
      />
      <Select
        label={t('role.character')}
        value={character}
        options={(Object.keys(CHARACTERS) as Character[]).map((value) => ({
          value,
          label: t(`character.${value}`),
        }))}
        onChange={(value) => change({ character: value })}
      />
      <div className="buttons">
        <button onClick={onListen}>{t('role.listen')}</button>
        {custom && <button onClick={() => update({ roles: otherRoles })}>{t('role.reset')}</button>}
      </div>
    </div>
  );
}
