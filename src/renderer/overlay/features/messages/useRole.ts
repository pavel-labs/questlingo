import type { Language } from '#shared/languages';
import { getRole, type CustomRole } from '#shared/roles';
import { useSettings } from '../../context/SettingsContext';

// The voice and the character of an NPC, chosen by the name or by the player
export function useRole(name: string, lang: Language) {
  const { settings, update } = useSettings();
  const { [name]: custom, ...otherRoles } = settings.roles;

  return {
    role: getRole(name, lang, settings.roles),
    isCustom: !!custom,
    change: (patch: CustomRole) =>
      update({ roles: { ...otherRoles, [name]: { ...custom, ...patch } } }),
    reset: () => update({ roles: otherRoles }),
  };
}
