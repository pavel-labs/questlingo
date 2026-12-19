import type { Message } from '#shared/messages';
import { getRole } from '#shared/roles';
import type { Settings } from '#shared/settings';
import { findPiperVoice, getDefaultNarrator } from '#shared/voices';
import { getWindowsVoices } from './windowsVoices';

const NARRATOR_RATE = 0.95;

// A sentence that is being played
export interface Sound {
  finished: Promise<void>;
  stop: () => void;
}

export interface SpeechOptions {
  // in the order of preference, some of them may not be downloaded yet
  piperVoiceIds: string[];
  windowsVoice: SpeechSynthesisVoice | null;
  rate: number;
  pitch: number;
  volume: number;
  echo: number;
}

export function getSpeechOptions(
  { kind, speaker, lang }: Message,
  settings: Settings,
): SpeechOptions {
  const { rate, pitch, volume } = settings;
  const windowsVoices = getWindowsVoices(lang);
  const defaultNarrator = getDefaultNarrator(lang);
  const findWindowsVoice = (id: string) =>
    windowsVoices.find(({ voiceURI }) => voiceURI === id) ?? windowsVoices[0] ?? null;

  if (kind === 'quest') {
    const narrator = findPiperVoice(settings.questVoice, lang, defaultNarrator);
    return {
      piperVoiceIds: narrator ? [narrator.id] : [],
      windowsVoice: findWindowsVoice(settings.questVoice),
      rate: rate * NARRATOR_RATE,
      pitch,
      volume,
      echo: 0,
    };
  }

  if (settings.castNpc || settings.roles[speaker]) {
    const role = getRole(speaker, lang, settings.roles);
    return {
      piperVoiceIds: [role.voice.id, defaultNarrator.id],
      windowsVoice: findWindowsVoice(settings.voice),
      rate: rate * role.rate,
      pitch: pitch * role.pitch,
      volume,
      echo: role.echo,
    };
  }

  const voice = findPiperVoice(settings.voice, lang);
  return {
    piperVoiceIds: voice ? [voice.id] : [],
    windowsVoice: findWindowsVoice(settings.voice),
    rate,
    pitch,
    volume,
    echo: 0,
  };
}
