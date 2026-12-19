import type { Speech } from '#shared/messages';

const TARGET_LOUDNESS = 0.09;
const MAX_GAIN = 4;
const SILENCE_LEVEL = 0.01;
// Quiet sounds at the edges of a word should not be lost
const EDGE_SECONDS = 0.03;

// Voices were recorded at different volumes, some are five times louder than others
export function getLoudnessGain(samples: Float32Array): number {
  let sum = 0;
  let peak = 0;
  for (const sample of samples) {
    sum += sample * sample;
    peak = Math.max(peak, Math.abs(sample));
  }
  const loudness = Math.sqrt(sum / samples.length);
  if (loudness === 0) return 1;
  return Math.min(TARGET_LOUDNESS / loudness, 1 / peak, MAX_GAIN);
}

// Every voice leaves a different silence around a sentence
export function trimSilence({ samples, sampleRate }: Speech): Speech {
  const isSound = (sample: number) => Math.abs(sample) > SILENCE_LEVEL;
  const start = samples.findIndex(isSound);
  if (start < 0) return { samples, sampleRate };

  const end = samples.findLastIndex(isSound);
  const edge = Math.round(sampleRate * EDGE_SECONDS);
  return { samples: samples.slice(Math.max(0, start - edge), end + edge), sampleRate };
}
