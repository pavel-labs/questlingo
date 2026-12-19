import { expect, it } from 'vitest';
import { getAccelerator } from '../../src/renderer/overlay/features/settings/fields/accelerator';

const NONE = { ctrlKey: false, altKey: false, shiftKey: false };

it.each([
  [{ code: 'KeyQ', ctrlKey: true, altKey: true }, 'Control+Alt+Q'],
  [{ code: 'Digit5', altKey: true, shiftKey: true }, 'Alt+Shift+5'],
  [{ code: 'F9' }, 'F9'],
  // It would block the key in the game
  [{ code: 'KeyQ' }, null],
  [{ code: 'KeyQ', shiftKey: true }, null],
  [{ code: 'ControlLeft', ctrlKey: true }, null],
])('%o', (keys, expected) => {
  expect(getAccelerator({ ...NONE, ...keys })).toBe(expected);
});
