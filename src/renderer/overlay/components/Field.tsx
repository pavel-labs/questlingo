import type { ReactNode } from 'react';
import styles from './Field.module.css';

interface Props {
  label: string;
  // id of the input, a group of buttons does not have one
  htmlFor?: string;
  children: ReactNode;
}

// A row with a label on the left
export function Field({ label, htmlFor, children }: Props) {
  return (
    <div className={styles.field}>
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
      {htmlFor ? children : <div className={styles.buttons}>{children}</div>}
    </div>
  );
}
