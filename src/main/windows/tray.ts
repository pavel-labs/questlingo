import { Menu, nativeImage, Tray, type MenuItemConstructorOptions } from 'electron';
import path from 'node:path';

// The icon next to the clock is the way back to a hidden or locked window
export class AppTray {
  private tray: Tray;

  constructor(
    private getMenu: () => MenuItemConstructorOptions[],
    onClick: () => void,
  ) {
    const icon = nativeImage.createFromPath(path.join(import.meta.dirname, 'icon.ico'));
    this.tray = new Tray(icon);
    this.tray.setToolTip('Questlingo');
    this.tray.on('click', onClick);
    this.update();
  }

  update() {
    if (!this.tray.isDestroyed()) this.tray.setContextMenu(Menu.buildFromTemplate(this.getMenu()));
  }

  destroy() {
    this.tray.destroy();
  }
}
