import { vi } from 'vitest';
import type { OverlayApi, OverlayEvents } from '#shared/ipc';

type Listener = (data: never) => void;

const listeners = new Map<string, Set<Listener>>();

// Plays the role of the main process
export const fakeApi = {
  init: vi.fn(),
  updateSettings: vi.fn(),
  resetSettings: vi.fn(),
  chooseFolder: vi.fn(),
  selectRegion: vi.fn(),
  clearRegion: vi.fn(),
  readQuest: vi.fn(),
  forgetQuests: vi.fn(),
  suspendHotkeys: vi.fn(),
  setEditing: vi.fn(),
  pullModel: vi.fn(),
  testTranslation: vi.fn(),
  synthesize: vi.fn(),
  installUpdate: vi.fn(),
  quit: vi.fn(),
  on: (event, listener) => {
    const all = listeners.get(event) ?? new Set();
    listeners.set(event, all.add(listener));
    return () => all.delete(listener);
  },
} satisfies OverlayApi;

export function emit<Name extends keyof OverlayEvents>(event: Name, data: OverlayEvents[Name]) {
  for (const listener of listeners.get(event) ?? []) listener(data as never);
}
