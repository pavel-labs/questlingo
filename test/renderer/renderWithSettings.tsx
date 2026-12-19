import { render } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, type Settings } from '#shared/settings';
import { I18nProvider } from '../../src/renderer/overlay/context/I18nContext';
import { SettingsProvider } from '../../src/renderer/overlay/context/SettingsContext';
import { fakeApi } from './fakeApi';

interface Props {
  initial: Partial<Settings>;
  children: ReactNode;
}

function Providers({ initial, children }: Props) {
  const [settings, setSettings] = useState<Settings>({
    ...DEFAULT_SETTINGS,
    uiLang: 'en',
    ...initial,
  });
  const [update] = useState(() => (patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
    fakeApi.updateSettings(patch);
  });
  return (
    <I18nProvider language={settings.uiLang}>
      <SettingsProvider settings={settings} update={update}>
        {children}
      </SettingsProvider>
    </I18nProvider>
  );
}

export function renderWithSettings(children: ReactNode, initial: Partial<Settings> = {}) {
  return render(<Providers initial={initial}>{children}</Providers>);
}
