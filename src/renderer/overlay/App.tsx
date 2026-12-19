import { useEffect, useState, type CSSProperties } from 'react';
import type { AppInfo } from '#shared/ipc';
import type { Settings } from '#shared/settings';
import { Footer } from './Footer';
import { Header } from './Header';
import { MessageList } from './messages/MessageList';
import { useMessages } from './messages/useMessages';
import { SettingsPanel } from './settings/SettingsPanel';
import { SettingsProvider } from './settingsContext';
import { useAppInfo } from './useAppInfo';
import { useOverlayEvent } from './useOverlayEvent';

function isConfigured({ game, folder, regions }: Settings) {
  return !!(game === 'eq2' ? folder : regions[`${game}.dialog`]);
}

export function App({ info }: { info: AppInfo }) {
  const { settings, update, status, newVersion } = useAppInfo(info);
  const [locked, setLocked] = useState(false);
  const [showSettings, setShowSettings] = useState(!isConfigured(info.settings));
  const closeSettings = () => setShowSettings(false);
  const messages = useMessages(settings, closeSettings);

  useEffect(() => {
    document.documentElement.lang = settings.uiLang;
  }, [settings.uiLang]);

  useOverlayEvent('locked', (isLocked) => {
    setLocked(isLocked);
    if (isLocked) closeSettings();
  });

  return (
    <SettingsProvider value={{ settings, update }}>
      <div className="app" style={{ '--font-size': `${settings.fontSize}px` } as CSSProperties}>
        {!locked && (
          <Header
            showSettings={showSettings}
            onToggleSettings={() => setShowSettings(!showSettings)}
          />
        )}
        <main>
          {showSettings ? (
            <SettingsPanel version={info.version} onClose={closeSettings} />
          ) : (
            <MessageList messages={messages} locked={locked} />
          )}
        </main>
        {!locked && <Footer status={status} newVersion={newVersion} />}
      </div>
    </SettingsProvider>
  );
}
