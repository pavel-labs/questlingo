import { useEffect } from 'react';
import { api } from './api';

let openEditors = 0;
let isReported = false;

// One editor can close while another opens, so the main process hears the result once
function report() {
  queueMicrotask(() => {
    const isEditing = openEditors > 0;
    if (isEditing === isReported) return;
    isReported = isEditing;
    api.setEditing(isEditing);
  });
}

// While the settings or the voice of an NPC are open, the window does not fade
export function useEditing() {
  useEffect(() => {
    openEditors += 1;
    report();
    return () => {
      openEditors -= 1;
      report();
    };
  }, []);
}
