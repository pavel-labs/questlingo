import { useState } from 'react';
import type { AppInfo } from '#shared/ipc';
import type { Settings } from '#shared/settings';
import { api } from './api';
import { useOverlayEvent } from './useOverlayEvent';

// What the main process tells about itself
export function useAppInfo(info: AppInfo) {
  const [settings, setSettings] = useState(info.settings);
  const [status, setStatus] = useState(info.status);
  const [newVersion, setNewVersion] = useState<string | null>(null);

  useOverlayEvent('settings', setSettings);
  useOverlayEvent('status', setStatus);
  useOverlayEvent('updateReady', setNewVersion);

  function update(patch: Partial<Settings>) {
    setSettings((current) => ({ ...current, ...patch }));
    api.updateSettings(patch);
  }

  return { settings, update, status, newVersion };
}
