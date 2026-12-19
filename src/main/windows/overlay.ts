import { BrowserWindow, screen } from 'electron';
import type { OverlayEvents } from '#shared/ipc';
import type { Rect } from '#shared/regions';
import type { Settings } from '#shared/settings';
import { sleep } from '../utils';
import { getPreload, loadPage } from './pages';

const DEFAULT_SIZE = { width: 560, height: 440 };
const VISIBLE_MARGIN = 50;

function isOnScreen({ x, y, width }: Rect) {
  return screen.getAllDisplays().some(({ workArea }) => {
    const right = workArea.x + workArea.width;
    const bottom = workArea.y + workArea.height;
    return (
      x < right - VISIBLE_MARGIN &&
      x + width > workArea.x + VISIBLE_MARGIN &&
      y >= workArea.y &&
      y < bottom - VISIBLE_MARGIN
    );
  });
}

export class Overlay {
  readonly window: BrowserWindow;
  private locked = false;

  constructor(
    private settings: Settings,
    onClose: (bounds: Rect) => void,
  ) {
    const { bounds, opacity } = settings;

    this.window = new BrowserWindow({
      ...(bounds && isOnScreen(bounds) ? bounds : DEFAULT_SIZE),
      minWidth: 440,
      minHeight: 220,
      frame: false,
      alwaysOnTop: true,
      fullscreenable: false,
      maximizable: false,
      backgroundColor: '#14171c',
      title: 'Questlingo',
      webPreferences: {
        preload: getPreload('overlay'),
        autoplayPolicy: 'no-user-gesture-required',
        backgroundThrottling: false,
      },
    });
    this.window.setAlwaysOnTop(true, 'screen-saver');
    this.window.setOpacity(opacity);
    this.window.on('close', () => onClose(this.window.getNormalBounds()));
    loadPage(this.window, 'overlay');
  }

  send<Name extends keyof OverlayEvents>(event: Name, data?: OverlayEvents[Name]) {
    if (!this.window.isDestroyed()) this.window.webContents.send(event, data);
  }

  toggleLock() {
    this.locked = !this.locked;
    this.window.setIgnoreMouseEvents(this.locked);
    this.send('locked', this.locked);
  }

  toggleVisibility() {
    if (this.window.isVisible()) {
      this.window.hide();
    } else {
      this.window.showInactive();
    }
  }

  async hideDuring<T>(task: () => Promise<T>): Promise<T> {
    this.window.setOpacity(0);
    await sleep(150);
    try {
      return await task();
    } finally {
      this.window.setOpacity(this.settings.opacity);
    }
  }
}
