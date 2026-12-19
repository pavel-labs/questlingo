import type { Language } from '#shared/languages';
import { getPiperVoices } from '#shared/voices';
import { useWindowsVoices } from './windowsVoices';

// All the voices that can read this language
export function useVoiceOptions(lang: Language) {
  const windowsVoices = useWindowsVoices(lang);
  return [
    ...getPiperVoices(lang).map(({ id, name }) => ({ value: id, label: `Piper: ${name}` })),
    ...windowsVoices.map(({ voiceURI, name }) => ({ value: voiceURI, label: name })),
  ];
}
