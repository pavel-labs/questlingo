import { getDefaultNarrator } from '#shared/voices';
import { Button } from '../../../components/Button';
import { Hint } from '../../../components/Hint';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { formatPercent, formatRate } from '../../../lib/format';
import { useVoiceOptions } from '../../speech/useVoiceOptions';
import { SettingCheckbox } from '../fields/SettingCheckbox';
import { SettingSlider } from '../fields/SettingSlider';
import { VoiceSelect } from '../fields/VoiceSelect';

interface Props {
  onTest: () => void;
}

export function VoiceSection({ onTest }: Props) {
  const t = useT();
  const { lang, castNpc } = useSettings().settings;
  const voiceOptions = useVoiceOptions(lang);
  const { name } = getDefaultNarrator(lang);
  const autoOption = { value: '', label: t('settings.autoVoice', { name }) };

  return (
    <Section title={t('settings.voice')}>
      <VoiceSelect
        name="questVoice"
        label="settings.narratorVoice"
        options={[autoOption, ...voiceOptions]}
      />
      <SettingCheckbox name="castNpc" label="settings.castNpc" />
      {!castNpc && <VoiceSelect name="voice" label="settings.npcVoice" options={voiceOptions} />}
      <Hint>{t(castNpc ? 'settings.castHint' : 'settings.voiceHint')}</Hint>
      <SettingSlider
        name="rate"
        label="settings.rate"
        min={0.5}
        max={2.5}
        step={0.1}
        format={formatRate}
      />
      <SettingSlider
        name="pitch"
        label="settings.pitch"
        min={0.5}
        max={1.5}
        step={0.05}
        format={formatPercent}
      />
      <SettingSlider
        name="volume"
        label="settings.volume"
        min={0}
        max={1}
        step={0.05}
        format={formatPercent}
      />
      <Button onClick={onTest}>{t('settings.test')}</Button>
    </Section>
  );
}
