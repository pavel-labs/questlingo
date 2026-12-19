import { DIALECT_WORDS } from '../translation/english/dialect';
import {
  AMBIGUOUS_NOUNS,
  LOCAL_AMBIGUOUS_NOUNS,
  LOCAL_NOUNS,
  NOUNS,
} from '../translation/fantasy/fantasyWords';

const CREATURES =
  'aviak drow ghast gnoll kobold lich manticore minotaur naga owlbear sarnak tiefling warg wyvern';
const OTHER_WORDS =
  'archmage axe de dwarven dwarves elven guildmaster lizardmen mithril orcish sigils spearmen';
const EXCLAMATIONS = 'argh ha hah heh hm hmm ok tsk';
const ABBREVIATIONS = 'dr mr ms npc sgt xp';

const getNouns = (words: Record<string, string>[]) =>
  words.flatMap(Object.keys).flatMap((noun) => [noun, `${noun}s`, `${noun}es`]);

// Dictionaries know little about dwarves and pirates
export const GAME_WORDS = new Set([
  ...Object.keys(DIALECT_WORDS),
  ...getNouns([NOUNS, AMBIGUOUS_NOUNS]),
  ...getNouns([...Object.values(LOCAL_NOUNS), ...Object.values(LOCAL_AMBIGUOUS_NOUNS)]),
  ...CREATURES.split(' ').flatMap((creature) => [creature, `${creature}s`]),
  ...[OTHER_WORDS, EXCLAMATIONS, ABBREVIATIONS].flatMap((words) => words.split(' ')),
]);
