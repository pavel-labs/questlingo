import { Activity, useRef, ViewTransition, type ReactNode } from 'react';
import { useKeepScrolledToEnd } from '../lib/useKeepScrolledToEnd';
import styles from './Panel.module.css';
import type { PanelName } from './view';

interface Props {
  name: PanelName;
  current: PanelName;
  // The newest text is at the end and has to stay in sight
  keepAtEnd?: boolean;
  children: ReactNode;
}

// The messages are on the left, the settings are on the right. Panels slide only when the player
// switches them, a new message has to appear at once.
const ANIMATIONS = {
  messages: {
    enter: { closeSettings: 'from-left', default: 'none' },
    exit: { openSettings: 'to-left', default: 'none' },
  },
  settings: {
    enter: { openSettings: 'from-right', default: 'none' },
    exit: { closeSettings: 'to-right', default: 'none' },
  },
};

// A hidden panel keeps its scroll position and everything that was typed
export function Panel({ name, current, keepAtEnd, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useKeepScrolledToEnd(ref, keepAtEnd === true);

  return (
    <Activity mode={name === current ? 'visible' : 'hidden'}>
      <ViewTransition default="none" {...ANIMATIONS[name]}>
        <div ref={ref} className={styles.panel}>
          <div>{children}</div>
        </div>
      </ViewTransition>
    </Activity>
  );
}
