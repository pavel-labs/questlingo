import type { Settings } from '#shared/settings';
import { Select } from '../../../components/Select';
import type { Option } from '../../../components/types';
import type { SettingName, SettingProps } from './types';
import { useSettingField } from './useSettingField';

interface Props<Name extends SettingName<string>> extends SettingProps<Name> {
  options: Option<Settings[Name]>[];
}

export function SettingSelect<Name extends SettingName<string>>({
  name,
  label,
  options,
}: Props<Name>) {
  return <Select {...useSettingField({ name, label })} options={options} />;
}
