import { useEffect, type RefObject } from 'react';

// Pixels that still count as the end
const END_MARGIN = 4;

// When the list is at the end, it stays there while the window or the text changes its size
export function useKeepScrolledToEnd(ref: RefObject<HTMLElement | null>, isEnabled: boolean) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !isEnabled) return;

    let isAtEnd = true;
    const checkEnd = () => {
      const { scrollHeight, scrollTop, clientHeight } = element;
      isAtEnd = scrollHeight - scrollTop - clientHeight <= END_MARGIN;
    };
    const observer = new ResizeObserver(() => {
      if (isAtEnd) element.scrollTop = element.scrollHeight;
    });

    element.addEventListener('scroll', checkEnd, { passive: true });
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => {
      element.removeEventListener('scroll', checkEnd);
      observer.disconnect();
    };
  }, [ref, isEnabled]);
}
