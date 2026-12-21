import { useLayoutEffect, useRef, useState, ViewTransition } from 'react';
import type { Message } from '#shared/messages';
import { Button } from '../../components/Button';
import { Hint } from '../../components/Hint';
import { useT } from '../../context/I18nContext';
import { MessageCard } from './MessageCard';
import styles from './MessageList.module.css';

const ENTER = { message: 'from-below', default: 'none' };

interface Props {
  messages: Message[];
  isLocked: boolean;
}

export function MessageList({ messages, isLocked }: Props) {
  const t = useT();
  const end = useRef<HTMLDivElement>(null);
  const isAtEnd = useRef(true);
  const shownId = useRef<number | null>(null);
  const [editedId, setEditedId] = useState<number | null>(null);
  const [hasUnseen, setHasUnseen] = useState(false);

  function watchEnd(element: HTMLDivElement) {
    end.current = element;
    const observer = new IntersectionObserver(([entry]) => {
      isAtEnd.current = entry.isIntersecting;
      if (entry.isIntersecting) setHasUnseen(false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }

  const scrollToEnd = () => end.current?.scrollIntoView(false);

  // The new message has to be in place before its animation starts. A player who scrolled up to
  // read something stays there, unless the message is important or the window is locked.
  useLayoutEffect(() => {
    const last = messages.at(-1);
    if (!last || last.id === shownId.current) return;
    shownId.current = last.id;
    if (isAtEnd.current || isLocked || last.priority !== 'normal') {
      scrollToEnd();
    } else {
      setHasUnseen(true);
    }
  }, [messages, isLocked]);

  if (messages.length === 0) return <Hint>{t('empty')}</Hint>;

  return (
    <>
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
      {hasUnseen && !isLocked && (
        <Button variant="primary" className={styles.newMessages} onClick={scrollToEnd}>
          ↓ {t('newMessages')}
        </Button>
      )}
      <div ref={watchEnd} className={styles.end} />
    </>
  );
}
