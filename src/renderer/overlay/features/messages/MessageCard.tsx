import { memo } from 'react';
import type { Message } from '#shared/messages';
import { useT } from '../../context/I18nContext';
import { useSettings } from '../../context/SettingsContext';
import { speak, stopSpeech } from '../speech/speech';
import styles from './MessageCard.module.css';
import { MessageHeader } from './MessageHeader';
import { ReplyList } from './ReplyList';
import { RoleEditor } from './RoleEditor';

interface Props {
  message: Message;
  isLocked: boolean;
  isEdited: boolean;
  onToggleEditor: (id: number) => void;
}

export const MessageCard = memo(function MessageCard({
  message,
  isLocked,
  isEdited,
  onToggleEditor,
}: Props) {
  const t = useT();
  const { settings } = useSettings();
  const { id, kind, speaker, lang, text, translation, replies } = message;
  const canEdit = kind === 'npc' && !isLocked;

  function replay() {
    stopSpeech();
    speak(message, settings);
  }

  return (
    <article className={styles.card}>
      <MessageHeader
        speaker={speaker}
        isEdited={isEdited}
        onEdit={canEdit ? () => onToggleEditor(id) : undefined}
        onReplay={translation && !isLocked ? replay : undefined}
      />
      {canEdit && isEdited && <RoleEditor name={speaker} lang={lang} onListen={replay} />}
      <div className={styles.translation}>{translation ?? text}</div>
      {!translation && <div className={styles.original}>{t('noTranslation')}</div>}
      {translation && settings.showOriginal && <div className={styles.original}>{text}</div>}
      <ReplyList replies={replies} />
    </article>
  );
});
