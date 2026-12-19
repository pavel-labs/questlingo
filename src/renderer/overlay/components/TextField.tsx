import { useId } from 'react';
import { Field } from './Field';
import type { InputProps } from './types';

// Saves the text when the field loses the focus
export function TextField({ label, value, onChange }: InputProps<string>) {
  const id = useId();

  function save(input: string) {
    const text = input.trim();
    if (text && text !== value) onChange(text);
  }

  return (
    <Field label={label} htmlFor={id}>
      <input
        key={value}
        id={id}
        type="text"
        defaultValue={value}
        onBlur={(event) => save(event.target.value)}
      />
    </Field>
  );
}
