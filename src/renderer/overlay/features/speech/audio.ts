import type { Speech } from '#shared/messages';
import type { Sound, SpeechOptions } from './options';
import { getLoudnessGain, trimSilence } from './samples';

const ECHO_SECONDS = 1.6;

let sharedContext: AudioContext | null = null;

function getAudioContext() {
  sharedContext ??= new AudioContext();
  return sharedContext;
}

// Fading noise makes the sound of a large stone hall
function createEchoEffect(audioContext: AudioContext) {
  const { sampleRate } = audioContext;
  const length = sampleRate * ECHO_SECONDS;
  const buffer = audioContext.createBuffer(2, length, sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    }
  }
  const effect = audioContext.createConvolver();
  effect.buffer = buffer;
  effect.connect(audioContext.destination);
  return effect;
}

let echoEffect: ConvolverNode | null = null;

function connect(source: AudioNode, target: AudioNode, volume: number) {
  const gain = source.context.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(target);
}

export function playAudio(
  speech: Speech,
  pause: number,
  { rate, pitch, volume, echo }: SpeechOptions,
): Sound {
  const audioContext = getAudioContext();
  const { samples, sampleRate } = trimSilence(speech);
  const buffer = audioContext.createBuffer(1, samples.length, sampleRate);
  buffer.copyToChannel(samples, 0);

  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = pitch;

  const loudness = volume * getLoudnessGain(samples);
  connect(source, audioContext.destination, loudness * (1 - echo / 2));
  if (echo > 0) {
    echoEffect ??= createEchoEffect(audioContext);
    connect(source, echoEffect, loudness * echo);
  }

  const finished = new Promise<void>((resolve) => {
    source.onended = () => resolve();
  });
  source.start(audioContext.currentTime + pause / rate);
  return { finished, stop: () => source.stop() };
}
