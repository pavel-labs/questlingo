import { getDefaultNarrator, getPiperVoices } from '#shared/voices';
import { Checkbox, Section, Select, Slider } from '../components/fields';
import { formatPercent } from '../components/format';
import { useSettings, useT } from '../settingsContext';
import { useWindowsVoices } from '../speech/windowsVoices';

const formatRate = (value: number) => `${value.toFixed(1)}×`;

interface Props {
  onTest: () => void;
}

export function VoiceSection({ onTest }: Props) {
  const t = useT();
  const { settings, update, bind } = useSettings();
  const windowsVoices = useWindowsVoices(settings.lang);
  const narrator = getDefaultNarrator(settings.lang);
  const voiceOptions = [
    ...getPiperVoices(settings.lang).map((voice) => ({
      value: voice.id,
      label: `Piper: ${voice.name}`,
    })),
    ...windowsVoices.map((voice) => ({ value: voice.voiceURI, label: voice.name })),
  ];
  const hasVoice = (id: string) => voiceOptions.some((option) => option.value === id);

  return (
    <Section title={t('settings.voice')}>
      <Select
        label={t('settings.narratorVoice')}
        options={[
          { value: '', label: t('settings.autoVoice', { name: narrator.name }) },
          ...voiceOptions,
        ]}
        value={hasVoice(settings.questVoice) ? settings.questVoice : ''}
        onChange={(questVoice) => update({ questVoice })}
      />
      <Checkbox label={t('settings.castNpc')} {...bind('castNpc')} />
      {settings.castNpc ? (
        <p className="hint">{t('settings.castHint')}</p>
      ) : (
        <>
          <Select
            label={t('settings.npcVoice')}
            options={voiceOptions}
            value={hasVoice(settings.voice) ? settings.voice : voiceOptions[0].value}
            onChange={(voice) => update({ voice })}
          />
          <p className="hint">{t('settings.voiceHint')}</p>
        </>
      )}
      <Slider
        label={t('settings.rate')}
        min={0.5}
        max={2.5}
        step={0.1}
        format={formatRate}
        {...bind('rate')}
      />
      <Slider
        label={t('settings.pitch')}
        min={0.5}
        max={1.5}
        step={0.05}
        format={formatPercent}
        {...bind('pitch')}
      />
      <Slider
        label={t('settings.volume')}
        min={0}
        max={1}
        step={0.05}
        format={formatPercent}
        {...bind('volume')}
      />
      <button onClick={onTest}>{t('settings.test')}</button>
    </Section>
  );
}
