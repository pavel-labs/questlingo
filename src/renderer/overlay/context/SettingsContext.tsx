import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { Settings } from '#shared/settings';

export type UpdateSettings = (patch: Partial<Settings>) => void;

interface SettingsContextValue {
  settings: Settings;
  update: UpdateSettings;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

interface Props extends SettingsContextValue {
  children: ReactNode;
}

export function SettingsProvider({ settings, update, children }: Props) {
  const value = useMemo(() => ({ settings, update }), [settings, update]);
  return <SettingsContext value={value}>{children}</SettingsContext>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings has to be used inside SettingsProvider');
  return context;
}
