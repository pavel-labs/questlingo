import { Slider, type SliderProps } from '../../../components/Slider';
import type { SettingName, SettingProps } from './types';
import { useSettingField } from './useSettingField';

type Props = SettingProps<SettingName<number>> &
  Pick<SliderProps, 'min' | 'max' | 'step' | 'format'>;

export function SettingSlider({ name, label, ...range }: Props) {
  return <Slider {...useSettingField({ name, label })} {...range} />;
}
