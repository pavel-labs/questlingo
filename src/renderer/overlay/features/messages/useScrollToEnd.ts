import { useEffect, useRef } from 'react';

// Returns a ref for the element at the end, it is shown every time the list changes
export function useScrollToEnd<Item>(items: Item[]) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [items]);

  return endRef;
}
