import { Button } from '../components/Button';
import { useT } from '../context/I18nContext';
import { useSettings } from '../context/SettingsContext';
import { stopSpeech } from '../features/speech/speech';
import { api } from '../lib/api';
import styles from './Header.module.css';
import type { PanelName } from './view';

interface Props {
  panel: PanelName;
  onSwitchPanel: (panel: PanelName) => void;
}

export function Header({ panel, onSwitchPanel }: Props) {
  const t = useT();
  const { settings, update } = useSettings();
  const { muted } = settings;
  const isSettingsOpen = panel === 'settings';

  function toggleMuted() {
    if (!muted) stopSpeech();
    update({ muted: !muted });
  }

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Questlingo</h1>
      <Button variant="primary" onClick={() => api.readQuest()}>
        {t('quest')}
      </Button>
      <Button variant="ghost" onClick={toggleMuted}>
        {t(muted ? 'soundOff' : 'soundOn')}
      </Button>
      <Button
        variant="ghost"
        aria-expanded={isSettingsOpen}
        onClick={() => onSwitchPanel(isSettingsOpen ? 'messages' : 'settings')}
      >
        {t(isSettingsOpen ? 'ready' : 'settings')}
      </Button>
      <Button variant="ghost" aria-label={t('close')} onClick={() => api.quit()}>
        ✕
      </Button>
    </header>
  );
}
