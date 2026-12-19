import { Checkbox } from '../../../components/Checkbox';
import type { SettingName, SettingProps } from './types';
import { useSettingField } from './useSettingField';

export function SettingCheckbox(props: SettingProps<SettingName<boolean>>) {
  return <Checkbox {...useSettingField(props)} />;
}
