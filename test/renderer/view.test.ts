import { expect, it } from 'vitest';
import { viewReducer, type View } from '../../src/renderer/overlay/app/view';

const MESSAGES: View = { panel: 'messages', isLocked: false };
const SETTINGS: View = { panel: 'settings', isLocked: false };

it('switches between the messages and the settings', () => {
  expect(viewReducer(MESSAGES, { type: 'toggleSettings' })).toEqual(SETTINGS);
  expect(viewReducer(SETTINGS, { type: 'toggleSettings' })).toEqual(MESSAGES);
  expect(viewReducer(SETTINGS, { type: 'showMessages' })).toEqual(MESSAGES);
});

it('closes the settings when the window gets locked', () => {
  const locked = viewReducer(SETTINGS, { type: 'setLocked', isLocked: true });
  expect(locked).toEqual({ panel: 'messages', isLocked: true });
  expect(viewReducer(locked, { type: 'setLocked', isLocked: false })).toEqual(MESSAGES);
});
