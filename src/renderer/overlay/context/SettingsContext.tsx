import { createContext, use, type ReactNode } from 'react';
import type { Settings } from '#shared/settings';

interface SettingsContextValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

interface Props extends SettingsContextValue {
  children: ReactNode;
}

export function SettingsProvider({ settings, update, children }: Props) {
  return <SettingsContext value={{ settings, update }}>{children}</SettingsContext>;
}

export function useSettings() {
  const context = use(SettingsContext);
  if (!context) throw new Error('useSettings has to be used inside SettingsProvider');
  return context;
}
