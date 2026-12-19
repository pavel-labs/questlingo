import type { ComponentProps } from 'react';
import { joinClasses } from '../lib/joinClasses';
import styles from './Button.module.css';

interface Props extends ComponentProps<'button'> {
  variant?: 'ghost' | 'primary';
}

export function Button({ variant, className, ...props }: Props) {
  return (
    <button
      type="button"
      className={joinClasses(styles.button, variant && styles[variant], className)}
      {...props}
    />
  );
}
