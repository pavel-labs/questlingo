import { expect, it } from 'vitest';
import { viewReducer, type View } from '../../src/renderer/overlay/app/view';

const MESSAGES: View = { panel: 'messages', isLocked: false };
const SETTINGS: View = { panel: 'settings', isLocked: false };

it('switches the panels', () => {
  expect(viewReducer(MESSAGES, { type: 'showPanel', panel: 'settings' })).toEqual(SETTINGS);
  expect(viewReducer(SETTINGS, { type: 'showPanel', panel: 'messages' })).toEqual(MESSAGES);
});

it('closes the settings when the window gets locked', () => {
  const locked = viewReducer(SETTINGS, { type: 'setLocked', isLocked: true });
  expect(locked).toEqual({ panel: 'messages', isLocked: true });
  expect(viewReducer(locked, { type: 'setLocked', isLocked: false })).toEqual(MESSAGES);
});
