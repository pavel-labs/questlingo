import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { fakeApi } from './fakeApi';
import { FakeIntersectionObserver } from './fakeObservers';

window.questlingo = fakeApi;

// jsdom does not have these
Element.prototype.scrollIntoView = vi.fn();
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);
vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
vi.stubGlobal('speechSynthesis', {
  getVoices: () => [],
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
});
vi.mock('../../src/renderer/overlay/features/speech/speech', () => ({
  speak: vi.fn(),
  stopSpeech: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
