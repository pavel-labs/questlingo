import type { Language } from './languages';
import type { Settings } from './settings';
import { getDefaultNarrator, getPiperVoices, type Gender, type PiperVoice } from './voices';

interface Sound {
  pitch: number;
  rate: number;
  // share of the echo in the sound, from 0 to 1
  echo: number;
}

export const CHARACTERS = {
  normal: { pitch: 1, rate: 1, echo: 0 },
  giant: { pitch: 0.8, rate: 0.95, echo: 0 },
  small: { pitch: 1.22, rate: 1.08, echo: 0 },
  elder: { pitch: 0.92, rate: 0.85, echo: 0 },
  ghost: { pitch: 0.95, rate: 0.88, echo: 0.5 },
  dragon: { pitch: 0.7, rate: 0.88, echo: 0.3 },
} satisfies Record<string, Sound>;

export type Character = keyof typeof CHARACTERS;

// What the player changed for an NPC, everything else is chosen by the name
export interface CustomRole {
  voiceId?: string;
  character?: Character;
}

export interface Role extends Sound {
  voice: PiperVoice;
  character: Character;
}

const CHARACTER_WORDS: [Character, RegExp][] = [
  ['dragon', /\b(dragon|drake|wyrm|wurm)\b/i],
  ['ghost', /\b(ghost|spirit|spect(er|re)|shade|wraith|phantom|undead|lich|banshee|skeleton)\b/i],
  ['giant', /\b(ogre|troll|giant|golem|treant|minotaur|cyclops)\b/i],
  [
    'small',
    /\b(gnome|fairy|faer(y|ie)|fae|pixie|brownie|halfling|ratonga|goblin|kobold|imp|child)\b/i,
  ],
  ['elder', /\b(elder|ancient|old|grandmother|grandfather|granny)\b/i],
];

const FEMALE_WORDS =
  /\b(lady|queen|princess|empress|duchess|baroness|countess|dame|mistress|madam|matron|mother|sister|grandmother|granny|aunt|wife|widow|daughter|maiden|girl|\w*woman|witch|hag|nun|nymph|dryad|fairy|harpy|banshee|barmaid|abbess|enchantress|goddess|hostess|huntress|priestess|seamstress|sorceress|waitress)\b/i;
const MALE_WORDS =
  /\b(lord|king|prince|priest|emperor|duke|baron|count|sir|master|father|brother|grandfather|uncle|husband|son|boy|\w*man|abbot|monk|wizard|sorcerer|god)\b/i;

// "Innkeeper Olga Ironhand" is a woman because of "Olga"
const OCCUPATIONS =
  /^(?:(?:an?|the|acolyte|adept|alchemist|apprentice|archmage|armorer|banker|bartender|blacksmith|captain|carpenter|chef|commander|cook|corporal|doctor|dr\.|druid|elder|farmer|general|guard|guardian|healer|herald|high|hunter|innkeeper|inquisitor|jeweler|knight|lieutenant|librarian|magister|mayor|mender|merchant|miner|officer|old|overseer|paladin|private|professor|ranger|sage|scholar|scout|sergeant|shaman|smith|tailor|trader|trainer|warden|young) )+/i;
const FEMALE_NAMES =
  /^(?:agnes|alice|ann|anne|beatrice|carol|catherine|claire|constance|daisy|dorothy|eleanor|emily|esther|eve|faith|frances|grace|harriet|hazel|helen|holly|hope|iris|isabel|ivy|jane|janet|jennifer|jenny|jill|joan|joyce|judith|karen|kate|katherine|kathleen|lily|lucy|margaret|marian|marie|mary|maud|megan|mildred|miriam|molly|nancy|nell|nellie|pearl|peggy|penelope|poppy|rachel|rose|rosemary|rosie|ruby|ruth|sally|sarah|scarlett?|sophie|susan|trudy|violet|vivian|willow|winifred|zoe)$/i;
const MALE_NAMES =
  /^(?:antoine|constantine|daniel|ezra|gabriel|joshua|luca|nathaniel|nikita|valentine|vanya)$/i;
const FEMALE_ENDINGS = /(a|anne|elle|ette|ine|lyn|lynn|wyn|wen|iel|issa|beth)$/i;

const MISMATCHED_GENDER_PITCH: Record<Gender, number> = { female: 1.15, male: 0.85 };

export function guessGender(name: string): Gender {
  if (FEMALE_WORDS.test(name)) return 'female';
  if (MALE_WORDS.test(name)) return 'male';

  const [firstName] = name.replace(OCCUPATIONS, '').split(' ');
  if (MALE_NAMES.test(firstName)) return 'male';
  return FEMALE_NAMES.test(firstName) || FEMALE_ENDINGS.test(firstName) ? 'female' : 'male';
}

// A voice chosen by the player tells more than the name
export function getGender(name: string, lang: Language, roles: Settings['roles']): Gender {
  return findCustomVoice(name, lang, roles)?.gender ?? guessGender(name);
}

export function guessCharacter(name: string): Character {
  return CHARACTER_WORDS.find(([, words]) => words.test(name))?.[0] ?? 'normal';
}

function getHash(text: string): number {
  let hash = 0;
  for (const char of text) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  // without this, names that differ only in the last letter would get similar voices
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
  return (hash ^ (hash >>> 12)) >>> 0;
}

function chooseVoice(name: string, lang: Language, gender: Gender): PiperVoice {
  const narrator = getDefaultNarrator(lang);
  const voices = getPiperVoices(lang);
  const others = voices.filter((voice) => voice !== narrator);
  const sameGender = others.filter((voice) => voice.gender === gender);

  const candidates = [sameGender, others, voices].find((list) => list.length > 0)!;
  return candidates[getHash(name) % candidates.length];
}

function findCustomVoice(name: string, lang: Language, roles: Settings['roles']) {
  return getPiperVoices(lang).find(({ id }) => id === roles[name]?.voiceId);
}

export function getRole(name: string, lang: Language, roles: Settings['roles']): Role {
  const gender = guessGender(name);
  const customVoice = findCustomVoice(name, lang, roles);
  const voice = customVoice ?? chooseVoice(name, lang, gender);
  const character = roles[name]?.character ?? guessCharacter(name);
  const sound = CHARACTERS[character];

  // NPCs with the same voice still sound a little different
  const variation = 1 + ((getHash(`${name} pitch`) % 13) - 6) / 60;
  const genderPitch = customVoice || voice.gender === gender ? 1 : MISMATCHED_GENDER_PITCH[gender];

  return { ...sound, voice, character, pitch: sound.pitch * variation * genderPitch };
}
