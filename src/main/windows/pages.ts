import type { BrowserWindow } from 'electron';
import path from 'node:path';

type Page = 'overlay' | 'region';

export function getPreload(page: Page) {
  return path.join(import.meta.dirname, 'preload', `${page}.cjs`);
}

export function loadPage(window: BrowserWindow, page: Page) {
  return window.loadFile(path.join(import.meta.dirname, page, 'index.html'));
}
