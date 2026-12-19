import { memo, useCallback, useState } from 'react';
import type { Message } from '#shared/messages';
import { Hint } from '../../components/Hint';
import { useT } from '../../context/I18nContext';
import { MessageCard } from './MessageCard';
import { useScrollToEnd } from './useScrollToEnd';

interface Props {
  messages: Message[];
  isLocked: boolean;
}

export const MessageList = memo(function MessageList({ messages, isLocked }: Props) {
  const t = useT();
  const endRef = useScrollToEnd(messages);
  const [editedId, setEditedId] = useState<number | null>(null);

  const toggleEditor = useCallback(
    (id: number) => setEditedId((current) => (current === id ? null : id)),
    [],
  );

  if (messages.length === 0) return <Hint>{t('empty')}</Hint>;

  return (
    <>
      {messages.map((message) => (
        <MessageCard
          key={message.id}
          message={message}
          isLocked={isLocked}
          isEdited={editedId === message.id}
          onToggleEditor={toggleEditor}
        />
      ))}
      <div ref={endRef} />
    </>
  );
});
