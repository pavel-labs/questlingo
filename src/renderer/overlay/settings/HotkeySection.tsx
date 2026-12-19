import type { HotkeyName } from '#shared/settings';
import { Section } from '../components/fields';
import { useSettings, useT } from '../settingsContext';
import { HotkeyField } from './HotkeyField';

const HOTKEYS: HotkeyName[] = ['quest', 'skip', 'lock', 'hide'];

export function HotkeySection() {
  const t = useT();
  const { settings, update } = useSettings();

  return (
    <Section title={t('settings.hotkeys')}>
      {HOTKEYS.map((name) => (
        <HotkeyField
          key={name}
          label={t(`hotkey.${name}`)}
          value={settings.hotkeys[name]}
          onChange={(accelerator) =>
            update({ hotkeys: { ...settings.hotkeys, [name]: accelerator } })
          }
        />
      ))}
    </Section>
  );
}
