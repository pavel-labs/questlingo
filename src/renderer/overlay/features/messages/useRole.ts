import type { Language } from '#shared/languages';
import { getRole, type CustomRole } from '#shared/roles';
import type { Settings } from '#shared/settings';
import { useSettings } from '../../context/SettingsContext';

function removeRole(roles: Settings['roles'], name: string) {
  const { [name]: _removed, ...others } = roles;
  return others;
}

// The voice and the character of an NPC, chosen by the name or by the player
export function useRole(name: string, lang: Language) {
  const { settings, update } = useSettings();
  const { roles } = settings;
  const custom = roles[name];

  return {
    role: getRole(name, lang, roles),
    isCustom: !!custom,
    change: (patch: CustomRole) => update({ roles: { ...roles, [name]: { ...custom, ...patch } } }),
    reset: () => update({ roles: removeRole(roles, name) }),
  };
}
