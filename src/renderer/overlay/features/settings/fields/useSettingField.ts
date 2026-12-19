import type { Settings } from '#shared/settings';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import type { SettingProps } from './types';

// Connects an input to a setting
export function useSettingField<Name extends keyof Settings>({ name, label }: SettingProps<Name>) {
  const t = useT();
  const { settings, update } = useSettings();
  return {
    label: t(label),
    value: settings[name],
    onChange: (value: Settings[Name]) => update({ [name]: value }),
  };
}
