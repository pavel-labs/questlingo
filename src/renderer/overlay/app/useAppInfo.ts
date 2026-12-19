import { useCallback, useState } from 'react';
import type { AppInfo } from '#shared/ipc';
import type { UpdateSettings } from '../context/SettingsContext';
import { api } from '../lib/api';
import { useOverlayEvent } from '../lib/useOverlayEvent';

// The state that lives in the main process
export function useAppInfo(initial: AppInfo) {
  const [settings, setSettings] = useState(initial.settings);
  const [status, setStatus] = useState(initial.status);
  const [newVersion, setNewVersion] = useState<string | null>(null);

  useOverlayEvent('settings', setSettings);
  useOverlayEvent('status', setStatus);
  useOverlayEvent('updateReady', setNewVersion);

  const updateSettings: UpdateSettings = useCallback((patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    api.updateSettings(patch);
  }, []);

  return { settings, updateSettings, status, newVersion };
}
