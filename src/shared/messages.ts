import type { Language } from './languages';

export interface MessageSource {
  kind: 'npc' | 'quest';
  speaker: string;
  // high interrupts the current speech, requested also closes the settings
  priority: 'normal' | 'high' | 'requested';
}

export interface Message extends MessageSource {
  id: number;
  text: string;
  lang: Language;
  translation: string | null;
  replies: string[];
}

export interface Speech {
  samples: Float32Array<ArrayBuffer>;
  sampleRate: number;
}
