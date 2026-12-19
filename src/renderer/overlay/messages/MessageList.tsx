import { useEffect, useRef, useState } from 'react';
import type { Message } from '#shared/messages';
import { useT } from '../settingsContext';
import { MessageCard } from './MessageCard';

interface Props {
  messages: Message[];
  locked: boolean;
}

export function MessageList({ messages, locked }: Props) {
  const t = useT();
  const endRef = useRef<HTMLDivElement>(null);
  const [editedId, setEditedId] = useState<number | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  if (messages.length === 0) return <p className="hint">{t('empty')}</p>;

  return (
    <>
      {messages.map((message) => (
        <MessageCard
          key={message.id}
          message={message}
          locked={locked}
          isEdited={editedId === message.id}
          onEdit={() => setEditedId(editedId === message.id ? null : message.id)}
        />
      ))}
      <div ref={endRef} />
    </>
  );
}
