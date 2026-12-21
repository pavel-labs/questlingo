import { act } from '@testing-library/react';

const intersectionObservers: { callback: IntersectionObserverCallback }[] = [];

// jsdom does not lay anything out, so the tests tell what is in sight
export class FakeIntersectionObserver {
  constructor(readonly callback: IntersectionObserverCallback) {
    intersectionObservers.push(this);
  }
  observe() {}
  disconnect() {}
}

export function setInSight(isIntersecting: boolean) {
  const entry = { isIntersecting } as IntersectionObserverEntry;
  act(() => intersectionObservers.at(-1)?.callback([entry], {} as IntersectionObserver));
}
