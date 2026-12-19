import type { TranslationKey } from '#shared/i18n';
import type { Settings } from '#shared/settings';

// Names of the settings that hold values of this type
export type SettingName<Value> = {
  [Name in keyof Settings]: Settings[Name] extends Value ? Name : never;
}[keyof Settings];

export interface SettingProps<Name extends keyof Settings> {
  name: Name;
  label: TranslationKey;
}
