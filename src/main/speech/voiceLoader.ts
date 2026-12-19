import os from 'node:os';
import type { MessageSource } from '#shared/messages';
import { getRole } from '#shared/roles';
import type { Settings } from '#shared/settings';
import { findPiperVoice, getDefaultNarrator, getPiperVoices } from '#shared/voices';
import type { Piper } from './piper';

// Every loaded voice takes almost 200 MB
const HAS_ENOUGH_MEMORY = os.totalmem() > 12 * 1024 ** 3;

// Downloads and loads the voices before somebody needs them
export class VoiceLoader {
  constructor(
    private piper: Piper,
    private settings: Settings,
  ) {}

  prepare() {
    const { lang, voice, questVoice, castNpc, muted, speakNpc } = this.settings;
    const narrator = findPiperVoice(questVoice, lang, getDefaultNarrator(lang));
    const npcVoices = castNpc ? getPiperVoices(lang) : [findPiperVoice(voice, lang)];
    const voices = [narrator, ...npcVoices].filter((item) => item !== null);

    for (const item of voices) this.piper.install(item);
    if (muted) return;

    const canLoadAll = speakNpc && HAS_ENOUGH_MEMORY;
    for (const item of voices) {
      if (canLoadAll || item === narrator) this.piper.preload(item);
    }
  }

  // Loads the voice of the NPC while the text is being translated
  prepareSpeaker({ kind, speaker }: MessageSource) {
    const { lang, roles, muted, speakNpc, castNpc } = this.settings;
    if (kind === 'quest' || muted || !speakNpc || !castNpc) return;
    this.piper.preload(getRole(speaker, lang, roles).voice);
  }
}
