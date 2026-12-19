import { useState, type KeyboardEvent } from 'react';
import { api } from '../../../lib/api';
import { getAccelerator } from './accelerator';

// While the keys are being recorded, the current hotkeys do not work
export function useHotkeyRecorder(onRecord: (accelerator: string) => void) {
  const [isRecording, setIsRecording] = useState(false);

  function start() {
    setIsRecording(true);
    api.suspendHotkeys(true);
  }

  function cancel() {
    if (!isRecording) return;
    setIsRecording(false);
    api.suspendHotkeys(false);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!isRecording) return;
    event.preventDefault();
    if (event.key === 'Escape') {
      cancel();
      return;
    }
    const accelerator = getAccelerator(event);
    if (!accelerator) return;
    setIsRecording(false);
    onRecord(accelerator);
  }

  return { isRecording, start, cancel, handleKeyDown };
}
