import { Button } from '../../components/Button';
import { useT } from '../../context/I18nContext';
import styles from './MessageHeader.module.css';

interface Props {
  speaker: string;
  isEdited: boolean;
  // Without these actions there are no buttons for them
  onEdit?: () => void;
  onReplay?: () => void;
}

export function MessageHeader({ speaker, isEdited, onEdit, onReplay }: Props) {
  const t = useT();
  return (
    <div className={styles.header}>
      {onEdit ? (
        <Button
          variant="ghost"
          className={styles.speaker}
          title={t('role.edit')}
          aria-expanded={isEdited}
          onClick={onEdit}
        >
          {speaker}
        </Button>
      ) : (
        speaker
      )}
      {onReplay && (
        <Button
          variant="ghost"
          className={styles.replay}
          title={t('repeat')}
          aria-label={`${t('repeat')}: ${speaker}`}
          onClick={onReplay}
        >
          ▶
        </Button>
      )}
    </div>
  );
}
