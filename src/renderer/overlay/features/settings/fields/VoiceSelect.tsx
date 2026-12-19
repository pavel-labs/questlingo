import type { TranslationKey } from '#shared/i18n';
import { Select } from '../../../components/Select';
import type { Option } from '../../../components/types';
import { useSettingField } from './useSettingField';

interface Props {
  name: 'voice' | 'questVoice';
  label: TranslationKey;
  options: Option<string>[];
}

// A voice of another language stays in the settings, the first option is shown instead of it
export function VoiceSelect({ name, label, options }: Props) {
  const field = useSettingField({ name, label });
  const isKnown = options.some(({ value }) => value === field.value);
  return <Select {...field} value={isKnown ? field.value : options[0].value} options={options} />;
}
