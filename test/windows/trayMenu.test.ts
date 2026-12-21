import { describe, expect, it, vi } from 'vitest';
import { getT } from '#shared/i18n';
import { DEFAULT_SETTINGS } from '#shared/settings';
import { getTrayMenu, type TrayActions } from '../../src/main/windows/trayMenu';

const actions: TrayActions = {
  toggleWindow: vi.fn(),
  toggleLock: vi.fn(),
  toggleMuted: vi.fn(),
  readQuest: vi.fn(),
  resetPlace: vi.fn(),
  quit: vi.fn(),
};
const t = getT('en');

describe('getTrayMenu', () => {
  it('names what each item will do now', () => {
    const settings = { ...DEFAULT_SETTINGS, muted: true };
    const menu = getTrayMenu({ isVisible: false, isLocked: true, settings }, actions, t);
    expect(menu.map((item) => item.label)).toEqual([
      'Show window',
      'Unlock window',
      'Turn sound on',
      'Read quest',
      undefined,
      'Reset window position',
      'Quit',
    ]);
  });

  it('shows the hotkeys without taking them', () => {
    const hotkeys = { ...DEFAULT_SETTINGS.hotkeys, lock: '' };
    const settings = { ...DEFAULT_SETTINGS, hotkeys };
    const [hide, lock] = getTrayMenu({ isVisible: true, isLocked: false, settings }, actions, t);

    expect(hide).toMatchObject({
      label: 'Hide window',
      accelerator: 'Control+Alt+H',
      registerAccelerator: false,
    });
    expect(lock).not.toHaveProperty('accelerator');
  });

  it('runs the action of the item', () => {
    const menu = getTrayMenu(
      { isVisible: true, isLocked: false, settings: DEFAULT_SETTINGS },
      actions,
      t,
    );
    const resetPlace = menu.find((item) => item.label === 'Reset window position')?.click;
    (resetPlace as () => void)();
    expect(actions.resetPlace).toHaveBeenCalledTimes(1);
  });
});
