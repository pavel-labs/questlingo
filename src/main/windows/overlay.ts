import { BrowserWindow, screen, type Point } from 'electron';
import type { OverlayEvents } from '#shared/ipc';
import type { Rect } from '#shared/regions';
import type { Settings } from '#shared/settings';
import { sleep } from '../utils';
import { Fader } from './fader';
import { getPreload, loadPage } from './pages';

const DEFAULT_SIZE = { width: 560, height: 440 };
const MIN_SIZE = { minWidth: 240, minHeight: 130 };
const SAVE_DELAY = 500;
const VISIBLE_MARGIN = 50;
const MOUSE_CHECK_INTERVAL = 250;
const FADE_STEPS = 12;
const FADE_STEP_TIME = 40;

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

function contains({ x, y, width, height }: Rect, point: Point) {
  return point.x >= x && point.x < x + width && point.y >= y && point.y < y + height;
}

export class Overlay {
  readonly window: BrowserWindow;
  private locked = false;
  private isHiddenForCapture = false;
  private isFaded = false;
  private fader = new Fader();
  private mouseTimer: NodeJS.Timeout | undefined;
  private fadeTimer: NodeJS.Timeout | undefined;
  private opacity: number;

  constructor(
    private settings: Settings,
    onBoundsChange: (bounds: Rect) => void,
  ) {
    const { bounds, opacity } = settings;
    this.opacity = opacity;

    this.window = new BrowserWindow({
      ...(bounds && isOnScreen(bounds) ? bounds : DEFAULT_SIZE),
      ...MIN_SIZE,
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
    // Saved at once, the place stays even if the computer turns off with the game
    let saveTimer: NodeJS.Timeout | undefined;
    const saveBounds = () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => onBoundsChange(this.window.getNormalBounds()), SAVE_DELAY);
    };
    this.window.on('move', saveBounds);
    this.window.on('resize', saveBounds);
    this.window.on('close', () => {
      clearTimeout(saveTimer);
      this.stopWatchingMouse();
      clearInterval(this.fadeTimer);
      onBoundsChange(this.window.getNormalBounds());
    });
    loadPage(this.window, 'overlay');
    this.fader.wake();
    this.updateFading();
  }

  get isLocked() {
    return this.locked;
  }

  send<Name extends keyof OverlayEvents>(event: Name, data?: OverlayEvents[Name]) {
    if (!this.window.isDestroyed()) this.window.webContents.send(event, data);
  }

  toggleLock() {
    this.locked = !this.locked;
    this.window.setIgnoreMouseEvents(this.locked);
    this.send('locked', this.locked);
  }

  show() {
    this.wake();
    this.window.showInactive();
  }

  toggleVisibility() {
    if (this.window.isVisible()) {
      this.window.hide();
    } else {
      this.show();
    }
  }

  // Brings back a window that got lost behind the edge of the screen or on a missing monitor
  resetPlace() {
    const { workArea } = screen.getPrimaryDisplay();
    this.window.setBounds({
      ...DEFAULT_SIZE,
      x: Math.round(workArea.x + (workArea.width - DEFAULT_SIZE.width) / 2),
      y: Math.round(workArea.y + (workArea.height - DEFAULT_SIZE.height) / 2),
    });
    if (this.locked) this.toggleLock();
    this.show();
  }

  setEditing(isEditing: boolean) {
    this.fader.setEditing(isEditing);
    this.checkFading();
  }

  // Something new to read
  wake(text?: string) {
    this.fader.wake(text);
    this.checkFading();
  }

  updateFading() {
    this.stopWatchingMouse();
    if (this.settings.idleOpacity < 1) {
      this.mouseTimer = setInterval(() => this.checkFading(), MOUSE_CHECK_INTERVAL);
    }
    this.isFaded = this.canFade();
    this.applyOpacity();
  }

  async hideDuring<T>(task: () => Promise<T>): Promise<T> {
    this.isHiddenForCapture = true;
    this.applyOpacity();
    await sleep(150);
    try {
      return await task();
    } finally {
      this.isHiddenForCapture = false;
      this.applyOpacity();
    }
  }

  private stopWatchingMouse() {
    clearInterval(this.mouseTimer);
    this.mouseTimer = undefined;
  }

  private canFade() {
    // A locked window lets the mouse through, so the mouse does not wake it up
    const isHovered =
      !this.locked && contains(this.window.getBounds(), screen.getCursorScreenPoint());
    return this.settings.idleOpacity < 1 && this.fader.canFade(isHovered);
  }

  private checkFading() {
    if (this.window.isDestroyed()) return;
    const isFaded = this.canFade();
    if (isFaded === this.isFaded) return;
    this.isFaded = isFaded;
    // Fading is slow, so it does not catch the eye in the middle of a fight. Coming back is instant.
    this.applyOpacity(isFaded);
  }

  private getOpacity() {
    const { opacity, idleOpacity } = this.settings;
    if (this.isHiddenForCapture) return 0;
    return this.isFaded ? Math.min(opacity, idleOpacity) : opacity;
  }

  private applyOpacity(isGradual = false) {
    clearInterval(this.fadeTimer);
    if (isGradual) {
      this.fadeTo(this.getOpacity());
    } else {
      this.setOpacity(this.getOpacity());
    }
  }

  private fadeTo(target: number) {
    const step = (target - this.opacity) / FADE_STEPS;
    let stepsLeft = FADE_STEPS;
    this.fadeTimer = setInterval(() => {
      stepsLeft -= 1;
      this.setOpacity(stepsLeft > 0 ? this.opacity + step : target);
      if (stepsLeft === 0) clearInterval(this.fadeTimer);
    }, FADE_STEP_TIME);
  }

  private setOpacity(opacity: number) {
    this.opacity = opacity;
    if (!this.window.isDestroyed()) this.window.setOpacity(opacity);
  }
}
