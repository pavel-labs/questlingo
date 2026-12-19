import { Component, type ReactNode } from 'react';
import { getT, type UiLanguage } from '#shared/i18n';
import { Button } from '../components/Button';
import styles from './ErrorBoundary.module.css';

// Without it an error in one component would leave an empty window without any buttons
export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    // The contexts are gone together with the app, but the page remembers the language
    const t = getT(document.documentElement.lang as UiLanguage);
    return (
      <div role="alert" className={styles.error}>
        {t('crash')}
        <Button onClick={() => window.location.reload()}>{t('reload')}</Button>
      </div>
    );
  }
}
