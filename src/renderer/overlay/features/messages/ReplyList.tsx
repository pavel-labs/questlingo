import { useT } from '../../context/I18nContext';
import styles from './ReplyList.module.css';

// What the player can answer
export function ReplyList({ replies }: { replies: string[] }) {
  const t = useT();
  if (replies.length === 0) return null;

  return (
    <ol className={styles.replies} aria-label={t('replies')}>
      {replies.map((reply, index) => (
        <li key={index}>{reply}</li>
      ))}
    </ol>
  );
}
