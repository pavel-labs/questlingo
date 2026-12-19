export interface InputProps<Value> {
  label: string;
  value: Value;
  onChange: (value: Value) => void;
}

export interface Option<Value extends string> {
  value: Value;
  label: string;
}
