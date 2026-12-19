import { TextField } from '../../../components/TextField';
import type { SettingName, SettingProps } from './types';
import { useSettingField } from './useSettingField';

export function SettingText(props: SettingProps<SettingName<string>>) {
  return <TextField {...useSettingField(props)} />;
}
