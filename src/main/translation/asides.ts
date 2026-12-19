import type { Gender } from '../../voices';
import { capitalize } from './replace';

// Gestures, sounds and remarks: "*looks at you* Who sent you?", "(Leave) I have to go."

export interface Aside {
  text: string;
  isGesture: boolean;
}

interface Parts {
  aside: Aside | null;
  speech: string;
}

const GESTURES =
  /^(?:bow|burp|chuckle|cough|cry|gasp|grin|groan|growl|laugh|nod|shrug|sigh|smile|sniff|sob|wink|yawn)$/i;
const PRONOUNS = /^(?:On|Ona|Er|Sie|Él|Ella|Il|Elle|Он|Она|Він|Вона) /;

// Only what stands at the beginning can be moved out, the rest would break the sentence
export function splitAside(sentence: string): Parts {
  const [, gesture, remark, rest = sentence] =
    sentence.match(/^(?:\*([^*]+)\*|\(([^()]+)\))\s*(.*)$/s) ?? [];
  const text = gesture ?? remark;
  return {
    aside: text ? { text: text.trim(), isGesture: !!gesture || GESTURES.test(text) } : null,
    speech: rest.replace(/\s*\*[^*]+\*,?/g, '').trim(),
  };
}

// "sighs" → "He sighs.", and there is nothing to say about "hic"
export function describeGesture(gesture: string, gender: Gender): string | null {
  const text = gesture.replace(/[.!]+$/, '').toLowerCase();
  const [verb] = text.split(' ');
  const pronoun = gender === 'male' ? 'He' : 'She';
  if (/ing$/.test(verb)) return `${pronoun} is ${text}.`;
  if (GESTURES.test(text)) return `${pronoun} ${text.replace(/y$/, 'ie')}s.`;
  return /[^s]s$/.test(verb) ? `${pronoun} ${text}.` : null;
}

export function formatGesture(translation: string): string {
  const text = translation.replace(PRONOUNS, '').replace(/\.$/, '');
  return `*${text[0].toLowerCase()}${text.slice(1)}*`;
}

export function formatRemark(translation: string): string {
  return `(${capitalize(translation.replace(/\.$/, ''))})`;
}
