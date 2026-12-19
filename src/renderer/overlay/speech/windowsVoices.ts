import { useEffect, useState } from 'react';
import type { Language } from '#shared/languages';
import type { Sound, SpeechOptions } from './options';

const SILENCE: Sound = { finished: Promise.resolve(), stop: () => {} };

export function getWindowsVoices(lang: Language) {
  return speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(lang));
}

export function useWindowsVoices(lang: Language) {
  const [voices, setVoices] = useState(() => getWindowsVoices(lang));

  useEffect(() => {
    const updateVoices = () => setVoices(getWindowsVoices(lang));
    updateVoices();
    speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => speechSynthesis.removeEventListener('voiceschanged', updateVoices);
  }, [lang]);

  return voices;
}

export function playWithWindows(
  text: string,
  { windowsVoice, rate, pitch, volume }: SpeechOptions,
): Sound {
  if (!windowsVoice) return SILENCE;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = windowsVoice;
  utterance.lang = windowsVoice.lang;
  utterance.rate = rate;
  utterance.pitch = pitch;
  utterance.volume = volume;

  const finished = new Promise<void>((resolve) => {
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
  });
  speechSynthesis.speak(utterance);
  return { finished, stop: () => speechSynthesis.cancel() };
}
