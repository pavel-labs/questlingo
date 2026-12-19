import { useId } from 'react';
import { Field } from './Field';
import type { InputProps, Option } from './types';

export interface SelectProps<Value extends string> extends InputProps<Value> {
  options: Option<Value>[];
}

export function Select<Value extends string>({
  label,
  value,
  onChange,
  options,
}: SelectProps<Value>) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as Value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
