import { Activity, ViewTransition, type ReactNode } from 'react';
import styles from './Panel.module.css';
import type { PanelName } from './view';

interface Props {
  name: PanelName;
  current: PanelName;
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
export function Panel({ name, current, children }: Props) {
  return (
    <Activity mode={name === current ? 'visible' : 'hidden'}>
      <ViewTransition default="none" {...ANIMATIONS[name]}>
        <div className={styles.panel}>{children}</div>
      </ViewTransition>
    </Activity>
  );
}
