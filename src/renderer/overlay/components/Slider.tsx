import { useId } from 'react';
import { Field } from './Field';
import styles from './Slider.module.css';
import type { InputProps } from './types';

export interface SliderProps extends InputProps<number> {
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
}

export function Slider({ label, value, onChange, format, ...range }: SliderProps) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <input
        id={id}
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        {...range}
      />
      <output className={styles.value}>{format ? format(value) : value}</output>
    </Field>
  );
}
