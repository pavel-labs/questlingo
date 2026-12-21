import { addTransitionType, startTransition, useReducer, useRef, type CSSProperties } from 'react';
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
import { Panel } from './Panel';
import { useAppInfo } from './useAppInfo';
import { useFontZoom } from './useFontZoom';
import { viewReducer, type PanelName, type View } from './view';

function getInitialView({ game, folder, regions }: Settings): View {
  const isConfigured = game === 'eq2' ? folder : regions[`${game}.dialog`];
  return { panel: isConfigured ? 'messages' : 'settings', isLocked: false };
}

export function App({ info }: { info: AppInfo }) {
  const { settings, updateSettings, status, newVersion } = useAppInfo(info);
  const [{ panel, isLocked }, dispatch] = useReducer(viewReducer, info.settings, getInitialView);

  const messages = useMessages(settings, () => dispatch({ type: 'showPanel', panel: 'messages' }));
  useOverlayEvent('locked', (locked) => dispatch({ type: 'setLocked', isLocked: locked }));

  const contentRef = useRef<HTMLElement>(null);
  useFontZoom(contentRef, settings.fontSize, (fontSize) => updateSettings({ fontSize }));

  function switchPanel(next: PanelName) {
    startTransition(() => {
      addTransitionType(next === 'settings' ? 'openSettings' : 'closeSettings');
      dispatch({ type: 'showPanel', panel: next });
    });
  }

  const style = { '--font-size': `${settings.fontSize}px` } as CSSProperties;

  return (
    <I18nProvider language={settings.uiLang}>
      <SettingsProvider settings={settings} update={updateSettings}>
        <div className={styles.app} style={style}>
          {!isLocked && <Header panel={panel} onSwitchPanel={switchPanel} />}
          <main ref={contentRef} className={styles.content}>
            <Panel name="messages" current={panel} keepAtEnd>
              <MessageList messages={messages} isLocked={isLocked} />
            </Panel>
            <Panel name="settings" current={panel}>
              <SettingsPanel version={info.version} onClose={() => switchPanel('messages')} />
            </Panel>
          </main>
          {!isLocked && <Footer status={status} newVersion={newVersion} />}
        </div>
      </SettingsProvider>
    </I18nProvider>
  );
}
