import { useEffect, useRef } from 'react';
import type { OverlayEvents } from '#shared/ipc';
import { api } from './api';

// Always calls the listener from the latest render
export function useOverlayEvent<Name extends keyof OverlayEvents>(
  event: Name,
  listener: (data: OverlayEvents[Name]) => void,
) {
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => api.on(event, (data) => latest.current(data)), [event]);
}
