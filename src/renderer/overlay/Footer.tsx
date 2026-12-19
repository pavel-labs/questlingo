import { api } from './api';
import { useT } from './settingsContext';

interface Props {
  status: string;
  newVersion: string | null;
}

export function Footer({ status, newVersion }: Props) {
  const t = useT();
  return (
    <footer>
      <span role="status">{status}</span>
      {newVersion && (
        <button onClick={() => api.installUpdate()}>{t('update', { version: newVersion })}</button>
      )}
    </footer>
  );
}
