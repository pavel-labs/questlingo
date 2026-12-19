import { api } from './api';
import { useSettings, useT } from './settingsContext';
import { stopSpeech } from './speech/speech';

interface Props {
  showSettings: boolean;
  onToggleSettings: () => void;
}

export function Header({ showSettings, onToggleSettings }: Props) {
  const t = useT();
  const { settings, update } = useSettings();

  function toggleMuted() {
    if (!settings.muted) stopSpeech();
    update({ muted: !settings.muted });
  }

  return (
    <header>
      <h1>Questlingo</h1>
      <button className="primary" onClick={() => api.readQuest()}>
        {t('quest')}
      </button>
      <button onClick={toggleMuted}>{settings.muted ? t('soundOff') : t('soundOn')}</button>
      <button aria-expanded={showSettings} onClick={onToggleSettings}>
        {showSettings ? t('ready') : t('settings')}
      </button>
      <button aria-label={t('close')} onClick={() => api.quit()}>
        ✕
      </button>
    </header>
  );
}
