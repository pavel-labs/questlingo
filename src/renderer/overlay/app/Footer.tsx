import { Button } from '../components/Button';
import { useT } from '../context/I18nContext';
import { api } from '../lib/api';
import styles from './Footer.module.css';

interface Props {
  status: string;
  newVersion: string | null;
}

export function Footer({ status, newVersion }: Props) {
  const t = useT();
  return (
    <footer className={styles.footer}>
      <output className={styles.status} title={status}>
        {status}
      </output>
      {newVersion && (
        <Button onClick={() => api.installUpdate()}>{t('update', { version: newVersion })}</Button>
      )}
    </footer>
  );
}
