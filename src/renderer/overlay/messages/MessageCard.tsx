import type { Message } from '#shared/messages';
import { useSettings, useT } from '../settingsContext';
import { speak, stopSpeech } from '../speech/speech';
import { RoleEditor } from './RoleEditor';

interface Props {
  message: Message;
  locked: boolean;
  isEdited: boolean;
  onEdit: () => void;
}

export function MessageCard({ message, locked, isEdited, onEdit }: Props) {
  const t = useT();
  const { settings } = useSettings();
  const { kind, speaker, text, translation, replies } = message;
  const canEdit = kind === 'npc' && !locked;

  function replay() {
    stopSpeech();
    speak(message, settings);
  }

  return (
    <article>
      <div className="speaker">
        {canEdit ? (
          <button className="name" title={t('role.edit')} aria-expanded={isEdited} onClick={onEdit}>
            {speaker}
          </button>
        ) : (
          speaker
        )}
        {!locked && translation && (
          <button
            className="replay"
            title={t('repeat')}
            aria-label={`${t('repeat')}: ${speaker}`}
            onClick={replay}
          >
            ▶
          </button>
        )}
      </div>
      {canEdit && isEdited && <RoleEditor name={speaker} lang={message.lang} onListen={replay} />}
      <div className="translation">{translation ?? text}</div>
      {!translation && <div className="original">{t('noTranslation')}</div>}
      {translation && settings.showOriginal && <div className="original">{text}</div>}
      {replies.length > 0 && (
        <ol className="replies" aria-label={t('replies')}>
          {replies.map((reply, index) => (
            <li key={index}>{reply}</li>
          ))}
        </ol>
      )}
    </article>
  );
}
