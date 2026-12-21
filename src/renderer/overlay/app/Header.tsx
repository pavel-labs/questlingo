import type { ComponentProps } from 'react';
import { Button } from '../components/Button';
import { Icon, type IconName } from '../components/Icon';
import { useT } from '../context/I18nContext';
import { useSettings } from '../context/SettingsContext';
import { stopSpeech } from '../features/speech/speech';
import { api } from '../lib/api';
import styles from './Header.module.css';
import type { PanelName } from './view';

interface HeaderButtonProps extends ComponentProps<typeof Button> {
  icon: IconName;
  label: string;
}

// The label disappears in a narrow window, the icon and the tooltip stay
function HeaderButton({ icon, label, ...props }: HeaderButtonProps) {
  return (
    <Button title={label} {...props}>
      <Icon name={icon} />
      <span className={styles.label}>{label}</span>
    </Button>
  );
}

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
      <HeaderButton
        variant="primary"
        icon="play"
        label={t('quest')}
        onClick={() => api.readQuest()}
      />
      <HeaderButton
        variant="ghost"
        icon={muted ? 'soundOff' : 'soundOn'}
        label={t(muted ? 'soundOff' : 'soundOn')}
        onClick={toggleMuted}
      />
      <HeaderButton
        variant="ghost"
        icon={isSettingsOpen ? 'done' : 'settings'}
        label={t(isSettingsOpen ? 'ready' : 'settings')}
        aria-expanded={isSettingsOpen}
        onClick={() => onSwitchPanel(isSettingsOpen ? 'messages' : 'settings')}
      />
      <Button variant="ghost" title={t('close')} aria-label={t('close')} onClick={() => api.quit()}>
        <Icon name="close" />
      </Button>
    </header>
  );
}
