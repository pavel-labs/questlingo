import { Button } from '../../../components/Button';
import { Field } from '../../../components/Field';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { api } from '../../../lib/api';
import styles from './FolderField.module.css';

export function FolderField() {
  const t = useT();
  const { folder } = useSettings().settings;

  return (
    <Field label={t('settings.folder')}>
      <Button className={styles.folder} title={folder} onClick={() => api.chooseFolder()}>
        {folder || t('settings.choose')}
      </Button>
    </Field>
  );
}
