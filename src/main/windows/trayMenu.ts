import type { MenuItemConstructorOptions } from 'electron';
import type { TFunction, TranslationKey } from '#shared/i18n';
import type { HotkeyName, Settings } from '#shared/settings';

export interface TrayState {
  isVisible: boolean;
  isLocked: boolean;
  settings: Settings;
}

export interface TrayActions {
  toggleWindow(): void;
  toggleLock(): void;
  toggleMuted(): void;
  readQuest(): void;
  resetPlace(): void;
  quit(): void;
}

export function getTrayMenu(
  { isVisible, isLocked, settings }: TrayState,
  actions: TrayActions,
  t: TFunction,
): MenuItemConstructorOptions[] {
  // The hotkey is only shown next to the item, the app registers it itself
  const item = (label: TranslationKey, click: () => void, hotkey?: HotkeyName) => {
    const accelerator = hotkey && settings.hotkeys[hotkey];
    return {
      label: t(label),
      click,
      ...(accelerator && { accelerator, registerAccelerator: false }),
    };
  };

  return [
    item(isVisible ? 'tray.hide' : 'tray.show', actions.toggleWindow, 'hide'),
    item(isLocked ? 'tray.unlock' : 'tray.lock', actions.toggleLock, 'lock'),
    item(settings.muted ? 'tray.soundOn' : 'tray.soundOff', actions.toggleMuted, 'mute'),
    item('hotkey.quest', actions.readQuest, 'quest'),
    { type: 'separator' },
    item('tray.resetPlace', actions.resetPlace),
    item('tray.quit', actions.quit),
  ];
}
