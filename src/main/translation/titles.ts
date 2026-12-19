// The models take "Merchant Novak" for a full name but translate "the merchant Novak" correctly

const SYNONYMS: Record<string, string> = {
  Archmage: 'great wizard',
  Guardian: 'guard',
  Herald: 'messenger',
  Innkeeper: 'tavern owner',
  Mender: 'craftsman',
  Sentry: 'guard',
  Smith: 'blacksmith',
  Trader: 'merchant',
  Warden: 'keeper',
};

const TITLES = [
  ...Object.keys(SYNONYMS),
  'High Priest',
  'High Priestess',
  'Alchemist',
  'Apprentice',
  'Armorer',
  'Banker',
  'Blacksmith',
  'Carpenter',
  'Cook',
  'Druid',
  'Farmer',
  'Fisherman',
  'Foreman',
  'Guard',
  'Healer',
  'Hunter',
  'Jeweler',
  'Librarian',
  'Merchant',
  'Miner',
  'Monk',
  'Overseer',
  'Priestess',
  'Sage',
  'Scholar',
  'Scout',
  'Shaman',
  'Tailor',
  'Trainer',
  'Watchman',
  'Witch',
  'Wizard',
];

// "Guard Captain Smith", "Merchant Quarter"
const NOT_NAMES =
  'Academy|Camp|Captain|Caravan|Commander|Council|District|Grove|Guild|Hall|House|Keep|League|Lodge|Market|Order|Outpost|Post|Quarter|Road|Square|Street|Tower|Village|Watch|Wood';

const TITLE_WITH_NAME = new RegExp(
  `(?<start>(?:^|[.!?]["']? )(?:The )?)?\\b(?:the )?(?<title>${TITLES.join('|')}) (?!(?:${NOT_NAMES})\\b)(?=[A-Z][a-z])`,
  'g',
);

export function simplifyTitles(text: string): string {
  return text.replace(TITLE_WITH_NAME, (...args) => {
    const { start, title } = args.at(-1) as { start?: string; title: string };
    const word = SYNONYMS[title] ?? title.toLowerCase();
    return start === undefined ? `the ${word} ` : `${start.replace(/The $/, '')}The ${word} `;
  });
}
