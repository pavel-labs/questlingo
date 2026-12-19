import { globalShortcut } from 'electron';
import type { HotkeyName, Settings } from '#shared/settings';
import type { SetStatus } from './status';

function register(accelerator: string, action: () => void) {
  try {
    return globalShortcut.register(accelerator, action);
  } catch {
    return false;
  }
}

export class Hotkeys {
  constructor(
    private settings: Settings,
    private actions: Record<HotkeyName, () => void>,
    private setStatus: SetStatus,
  ) {}

  start() {
    this.stop();
    const { hotkeys } = this.settings;
    const names = Object.keys(this.actions) as HotkeyName[];
    const taken = names
      .filter((name) => hotkeys[name] && !register(hotkeys[name], this.actions[name]))
      .map((name) => hotkeys[name]);
    if (taken.length > 0) this.setStatus('status.keysBusy', { keys: taken.join(', ') });
  }

  stop() {
    globalShortcut.unregisterAll();
  }
}
