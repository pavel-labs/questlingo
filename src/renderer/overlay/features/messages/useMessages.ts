import { addTransitionType, startTransition, useState } from 'react';
import type { Message } from '#shared/messages';
import type { Settings } from '#shared/settings';
import { useOverlayEvent } from '../../lib/useOverlayEvent';
import { speak, stopSpeech } from '../speech/speech';

const MAX_MESSAGES = 50;

// Collects the messages and reads them aloud
export function useMessages(settings: Settings, onRequested: () => void) {
  const [messages, setMessages] = useState<Message[]>([]);

  useOverlayEvent('skip', stopSpeech);
  useOverlayEvent('message', (message) => {
    startTransition(() => {
      addTransitionType('message');
      setMessages((current) => [...current, message].slice(-MAX_MESSAGES));
      if (message.priority === 'requested') onRequested();
    });

    if (message.priority !== 'normal') stopSpeech();
    const isWanted = message.kind === 'quest' || settings.speakNpc;
    if (isWanted && !settings.muted) speak(message, settings);
  });

  return messages;
}
