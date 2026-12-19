import { BrowserWindow, screen } from 'electron';
import type { RegionCommands } from '#shared/ipc';
import type { Rect, Region } from '#shared/regions';
import { handleCommands } from '../ipc';
import { captureDisplay } from '../screen/capture';
import { getPreload, loadPage } from './pages';

// Covers the display with its own picture and lets the player draw a box on it
export async function pickRegion(near: Rect, tip: string): Promise<Region | null> {
  const display = screen.getDisplayMatching(near);
  const screenshot = await captureDisplay(display);

  const window = new BrowserWindow({
    ...display.bounds,
    frame: false,
    resizable: false,
    movable: false,
    skipTaskbar: true,
    enableLargerThanScreen: true,
    backgroundColor: '#000000',
    webPreferences: { preload: getPreload('region') },
  });
  window.setAlwaysOnTop(true, 'screen-saver');

  let region: Region | null = null;
  handleCommands<RegionCommands>(window.webContents, {
    init: () => ({ image: screenshot.toDataURL(), tip }),
    finish: (selected) => {
      if (selected) region = { displayId: String(display.id), ...selected };
      window.close();
    },
  });

  return new Promise((resolve) => {
    window.on('closed', () => resolve(region));
    loadPage(window, 'region');
  });
}
