import type { OverlayApi } from '#shared/ipc';

declare global {
  interface Window {
    questlingo: OverlayApi;
  }
}

export const api = window.questlingo;
