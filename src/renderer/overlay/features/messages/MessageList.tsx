import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
  type FragmentInstance,
} from 'react';
import type { Message } from '#shared/messages';
import { Hint } from '../../components/Hint';
import { useT } from '../../context/I18nContext';
import { MessageCard } from './MessageCard';

const ENTER = { message: 'from-below', default: 'none' };

interface Props {
  messages: Message[];
  isLocked: boolean;
}

export function MessageList({ messages, isLocked }: Props) {
  const t = useT();
  const listRef = useRef<FragmentInstance>(null);
  const [editedId, setEditedId] = useState<number | null>(null);

  // The new message has to be in place before its animation starts
  useLayoutEffect(() => {
    if (messages.length > 0) listRef.current?.scrollIntoView(false);
  }, [messages]);

  if (messages.length === 0) return <Hint>{t('empty')}</Hint>;

  return (
    <Fragment ref={listRef}>
      {messages.map((message) => (
        <ViewTransition key={message.id} default="none" enter={ENTER}>
          <MessageCard
            message={message}
            isLocked={isLocked}
            isEdited={editedId === message.id}
            onToggleEditor={() => setEditedId(editedId === message.id ? null : message.id)}
          />
        </ViewTransition>
      ))}
    </Fragment>
  );
}
