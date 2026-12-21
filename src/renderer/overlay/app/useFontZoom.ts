import { useEffect, useEffectEvent, type RefObject } from 'react';

const MIN_SIZE = 12;
const MAX_SIZE = 30;

// Ctrl and the mouse wheel change the size of the text
export function useFontZoom(
  ref: RefObject<HTMLElement | null>,
  fontSize: number,
  onChange: (fontSize: number) => void,
) {
  const zoom = useEffectEvent((event: WheelEvent) => {
    if (!event.ctrlKey || event.deltaY === 0) return;
    event.preventDefault();
    const step = event.deltaY < 0 ? 1 : -1;
    const next = Math.min(MAX_SIZE, Math.max(MIN_SIZE, fontSize + step));
    if (next !== fontSize) onChange(next);
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // React listens to the wheel passively and could not stop the scrolling
    element.addEventListener('wheel', zoom, { passive: false });
    return () => element.removeEventListener('wheel', zoom);
  }, [ref]);
}
