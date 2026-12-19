type KeyPress = Pick<KeyboardEvent, 'code' | 'ctrlKey' | 'altKey' | 'shiftKey'>;

// Returns null when the keys cannot be a global shortcut
export function getAccelerator({ code, ctrlKey, altKey, shiftKey }: KeyPress): string | null {
  const key = code.replace(/^Key|^Digit/, '');
  const isFunctionKey = /^F\d{1,2}$/.test(key);
  if (!isFunctionKey && !/^[A-Z0-9]$/.test(key)) return null;

  // Without a modifier it would block that key in the game
  if (!isFunctionKey && !ctrlKey && !altKey) return null;

  const modifiers = [ctrlKey && 'Control', altKey && 'Alt', shiftKey && 'Shift'];
  return [...modifiers.filter(Boolean), key].join('+');
}
