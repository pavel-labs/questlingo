import { useEffect, useEffectEvent } from 'react';
import type { OverlayEvents } from '#shared/ipc';
import { api } from './api';

export function useOverlayEvent<Name extends keyof OverlayEvents>(
  event: Name,
  listener: (data: OverlayEvents[Name]) => void,
) {
  const handleEvent = useEffectEvent(listener);
  useEffect(() => api.on(event, (data) => handleEvent(data)), [event]);
}
