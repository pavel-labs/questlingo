import type { Message } from '#shared/messages';
import { splitSentences } from '#shared/sentences';
import type { Settings } from '#shared/settings';
import { api } from '../../lib/api';
import { playAudio } from './audio';
import { getSpeechOptions, type Sound, type SpeechOptions } from './options';
import { playWithWindows } from './windowsVoices';

const SENTENCE_PAUSE = 0.35;
const PARAGRAPH_PAUSE = 0.8;

interface Sentence {
  text: string;
  // seconds of silence before it
  pause: number;
}

let session = 0;
let queue: Promise<void> = Promise.resolve();
let currentSound: Sound | null = null;

function getSentences(text: string): Sentence[] {
  const sentences = text.split('\n').flatMap((paragraph) =>
    splitSentences(paragraph).map((sentence, index) => ({
      text: sentence,
      pause: index > 0 ? SENTENCE_PAUSE : PARAGRAPH_PAUSE,
    })),
  );
  if (sentences.length > 0) sentences[0].pause = 0;
  return sentences;
}

async function play(sentences: Sentence[], options: SpeechOptions, currentSession: number) {
  const { piperVoiceIds, rate, pitch } = options;

  // Raising the pitch also speeds up the playback, so the speech itself has to be slower
  const synthesize = (sentence: Sentence | undefined) =>
    sentence && piperVoiceIds.length > 0
      ? api.synthesize(piperVoiceIds, sentence.text, rate / pitch)
      : null;

  let nextSpeech = currentSession === session ? synthesize(sentences[0]) : null;
  for (const [index, sentence] of sentences.entries()) {
    const speech = await nextSpeech;
    if (currentSession !== session) return;

    nextSpeech = synthesize(sentences[index + 1]);
    currentSound = speech
      ? playAudio(speech, sentence.pause, options)
      : playWithWindows(sentence.text, options);
    await currentSound.finished;
  }
}

export function stopSpeech() {
  session += 1;
  queue = Promise.resolve();
  currentSound?.stop();
  currentSound = null;
}

export function speak(message: Message, settings: Settings) {
  if (!message.translation) return;

  const options = getSpeechOptions(message, settings);
  const sentences = getSentences(message.translation);
  const currentSession = session;

  queue = queue.then(() => play(sentences, options, currentSession)).catch(console.error);
}
