import type { Language } from '../../shared';
import type { ProtectedText } from './glossary';
import { matchCase } from './replace';

// The models decline "goblin" correctly but not its neighbours, so one is swapped for the other
interface Creatures {
  goblin: string;
  names: Record<string, string>;
  // гоблины → сарнаки, гоблинов → личей
  spelling: [RegExp, string][];
}

const CREATURES: Partial<Record<Language, Creatures>> = {
  ru: {
    goblin: 'гоблин',
    names: {
      aviak: 'авиак',
      centaur: 'кентавр',
      gnoll: 'гнолл',
      kobold: 'кобольд',
      lich: 'лич',
      ogre: 'огр',
      sarnak: 'сарнак',
      satyr: 'сатир',
    },
    spelling: [
      [/([гкхч])ы$/i, '$1и'],
      [/чов$/i, 'чей'],
      [/чом$/i, 'чем'],
    ],
  },
  pl: {
    goblin: 'goblin',
    names: { gnoll: 'gnoll', kobold: 'kobold', lich: 'lisz', ogre: 'ogr', sarnak: 'sarnak' },
    spelling: [
      [/szy$/i, 'sze'],
      [/ky$/i, 'ki'],
      [/kem$/i, 'kiem'],
    ],
  },
  uk: {
    goblin: 'гоблін',
    names: { gnoll: 'гнол', kobold: 'кобольд', lich: 'ліч', ogre: 'огр', sarnak: 'сарнак' },
    spelling: [
      [/чи$/i, 'чі'],
      [/чом$/i, 'чем'],
    ],
  },
};

const getPattern = (name: string) => new RegExp(`\\b${name}(?=(?:e?s)?\\b)`, 'gi');

export function swapCreature(text: string, lang: Language): ProtectedText | null {
  const creatures = CREATURES[lang];
  if (!creatures || /\bgoblin/i.test(text)) return null;

  const found = Object.keys(creatures.names).filter((name) => getPattern(name).test(text));
  if (found.length !== 1) return null;

  const [name] = found;
  return {
    text: text.replace(new RegExp(`${getPattern(name).source}(e?s)?`, 'gi'), (match, plural) =>
      matchCase(plural ? 'goblins' : 'goblin', match),
    ),
    restore: (translation) => {
      let isFound = false;
      const restored = translation.replace(
        new RegExp(`${creatures.goblin}(\\p{L}*)`, 'giu'),
        (match, ending) => {
          isFound = true;
          const word = creatures.spelling.reduce(
            (result, [pattern, replacement]) => result.replace(pattern, replacement),
            creatures.names[name] + ending,
          );
          return matchCase(word, match);
        },
      );
      return isFound ? restored : null;
    },
  };
}
