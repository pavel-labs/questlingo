import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { getT } from '#shared/i18n';
import { App } from './app/App';
import { ErrorBoundary } from './app/ErrorBoundary';
import './global.css';
import { api } from './lib/api';

async function start() {
  const info = await api.init();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary t={getT(info.settings.uiLang)}>
        <App info={info} />
      </ErrorBoundary>
    </StrictMode>,
  );
}

start();
