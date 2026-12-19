import { Component, type ReactNode } from 'react';
import type { TFunction } from '#shared/i18n';
import { Button } from '../components/Button';
import styles from './ErrorBoundary.module.css';

interface Props {
  t: TFunction;
  children: ReactNode;
}

// Without it an error in one component would leave an empty window without any buttons
export class ErrorBoundary extends Component<Props, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    const { t, children } = this.props;
    if (!this.state.hasError) return children;

    return (
      <div role="alert" className={styles.error}>
        {t('crash')}
        <Button onClick={() => window.location.reload()}>{t('reload')}</Button>
      </div>
    );
  }
}
