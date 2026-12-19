import type { HotkeyName } from '#shared/settings';
import { Button } from '../../../components/Button';
import { Field } from '../../../components/Field';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { useHotkeyRecorder } from './useHotkeyRecorder';

export function HotkeyField({ name }: { name: HotkeyName }) {
  const t = useT();
  const { settings, update } = useSettings();
  const { hotkeys } = settings;
  const { isRecording, start, cancel, handleKeyDown } = useHotkeyRecorder((accelerator) =>
    update({ hotkeys: { ...hotkeys, [name]: accelerator } }),
  );

  return (
    <Field label={t(`hotkey.${name}`)}>
      <Button onClick={start} onBlur={cancel} onKeyDown={handleKeyDown}>
        {isRecording ? t('settings.pressKeys') : hotkeys[name].replace('Control', 'Ctrl')}
      </Button>
    </Field>
  );
}
