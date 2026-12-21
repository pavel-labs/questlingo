import type { HotkeyName } from '#shared/settings';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { HotkeyField } from '../fields/HotkeyField';

const HOTKEYS: HotkeyName[] = ['quest', 'repeat', 'skip', 'mute', 'lock', 'hide'];

export function HotkeySection() {
  const t = useT();
  return (
    <Section title={t('settings.hotkeys')}>
      {HOTKEYS.map((name) => (
        <HotkeyField key={name} name={name} />
      ))}
    </Section>
  );
}
