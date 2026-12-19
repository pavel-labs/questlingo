import { useCallback, useReducer, type CSSProperties } from 'react';
import type { AppInfo } from '#shared/ipc';
import type { Settings } from '#shared/settings';
import { I18nProvider } from '../context/I18nContext';
import { SettingsProvider } from '../context/SettingsContext';
import { MessageList } from '../features/messages/MessageList';
import { useMessages } from '../features/messages/useMessages';
import { SettingsPanel } from '../features/settings/SettingsPanel';
import { useOverlayEvent } from '../lib/useOverlayEvent';
import styles from './App.module.css';
import { Footer } from './Footer';
import { Header } from './Header';
import { useAppInfo } from './useAppInfo';
import { viewReducer, type View } from './view';

function getInitialView({ game, folder, regions }: Settings): View {
  const isConfigured = game === 'eq2' ? folder : regions[`${game}.dialog`];
  return { panel: isConfigured ? 'messages' : 'settings', isLocked: false };
}

export function App({ info }: { info: AppInfo }) {
  const { settings, updateSettings, status, newVersion } = useAppInfo(info);
  const [{ panel, isLocked }, dispatch] = useReducer(viewReducer, info.settings, getInitialView);

  const showMessages = useCallback(() => dispatch({ type: 'showMessages' }), []);
  const messages = useMessages(settings, showMessages);
  useOverlayEvent('locked', (locked) => dispatch({ type: 'setLocked', isLocked: locked }));

  const style = { '--font-size': `${settings.fontSize}px` } as CSSProperties;

  return (
    <I18nProvider language={settings.uiLang}>
      <SettingsProvider settings={settings} update={updateSettings}>
        <div className={styles.app} style={style}>
          {!isLocked && (
            <Header
              isSettingsOpen={panel === 'settings'}
              onToggleSettings={() => dispatch({ type: 'toggleSettings' })}
            />
          )}
          <main className={styles.content}>
            {panel === 'settings' ? (
              <SettingsPanel version={info.version} onClose={showMessages} />
            ) : (
              <MessageList messages={messages} isLocked={isLocked} />
            )}
          </main>
          {!isLocked && <Footer status={status} newVersion={newVersion} />}
        </div>
      </SettingsProvider>
    </I18nProvider>
  );
}
