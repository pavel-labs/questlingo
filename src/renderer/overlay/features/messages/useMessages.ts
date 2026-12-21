import { addTransitionType, startTransition, useEffect, useState } from 'react';
import type { Message } from '#shared/messages';
import type { Settings } from '#shared/settings';
import { useOverlayEvent } from '../../lib/useOverlayEvent';
import { speak, stopSpeech } from '../speech/speech';

const MAX_MESSAGES = 50;

// Collects the messages and reads them aloud
export function useMessages(settings: Settings, onRequested: () => void) {
  const [messages, setMessages] = useState<Message[]>([]);

  useOverlayEvent('skip', stopSpeech);
  useOverlayEvent('repeat', () => {
    const last = messages.findLast((message) => message.translation);
    if (!last) return;
    stopSpeech();
    speak(last, settings);
  });

  // The sound can also be turned off with a hotkey or from the tray
  useEffect(() => {
    if (settings.muted) stopSpeech();
  }, [settings.muted]);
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
