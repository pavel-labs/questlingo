import { app, session } from 'electron';
import { startApp } from './app';
import type { Overlay } from './windows/overlay';

// The pages are local and never need to go anywhere or to ask for a permission
function restrictPages() {
  app.on('web-contents-created', (_event, page) => {
    page.on('will-navigate', (event) => event.preventDefault());
    page.setWindowOpenHandler(() => ({ action: 'deny' }));
  });
  session.defaultSession.setPermissionRequestHandler((_page, _permission, answer) => answer(false));
}

if (app.requestSingleInstanceLock()) {
  let overlay: Overlay | undefined;

  app.on('second-instance', () => overlay?.window.show());
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    restrictPages();
    overlay = startApp();
  });
} else {
  app.quit();
}
