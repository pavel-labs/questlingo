import styles from './Checkbox.module.css';
import type { InputProps } from './types';

export function Checkbox({ label, value, onChange }: InputProps<boolean>) {
  return (
    <label className={styles.checkbox}>
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
