import { createContext, useContext, useMemo } from 'react';
import { getT } from '#shared/i18n';
import type { Settings } from '#shared/settings';

interface SettingsContextValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider = SettingsContext.Provider;

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings has to be used inside SettingsProvider');
  const { settings, update } = context;

  // Connects a field to a setting
  function bind<Key extends keyof Settings>(key: Key) {
    return {
      value: settings[key],
      onChange: (value: Settings[Key]) => update({ [key]: value }),
    };
  }

  return { settings, update, bind };
}

// Texts in the language of the interface
export function useT() {
  const { uiLang } = useSettings().settings;
  return useMemo(() => getT(uiLang), [uiLang]);
}
