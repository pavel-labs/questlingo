import { StrictMode, Suspense, use } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { ErrorBoundary } from './app/ErrorBoundary';
import './global.css';
import { api } from './lib/api';
import './transitions.css';

const infoPromise = api.init();

function Root() {
  return <App info={use(infoPromise)} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Suspense>
        <Root />
      </Suspense>
    </ErrorBoundary>
  </StrictMode>,
);
