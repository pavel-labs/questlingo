import type { Language } from '../../shared';
import type { Rule } from './replace';

// The translation models learned from news and web pages, so a keep, a ward or a drake confuses
// them. Here are simpler words for such things and corrections of the words they still get wrong.

export type Words = Record<string, string>;

export const NOUNS: Words = {
  barrow: 'burial mound',
  brigand: 'bandit',
  cutpurse: 'thief',
  drake: 'dragon',
  dryad: 'forest nymph',
  fletcher: 'craftsman',
  griffon: 'griffin',
  guardhouse: 'guard post',
  guardian: 'guard',
  hag: 'witch',
  slaver: 'slave trader',
  sprite: 'fairy',
  tinker: 'craftsman',
  treant: 'living tree',
  wight: 'ghoul',
  wisp: 'ghostly light',
  worg: 'huge wolf',
  wraith: 'ghost',
  wyrm: 'great dragon',
};

export const LOCAL_NOUNS: Partial<Record<Language, Words>> = {
  ru: {
    flask: 'bottle',
    halberd: 'long axe',
    halfling: 'hobbit',
    pelt: 'hide',
    purse: 'wallet',
    rogue: 'thief',
    staff: 'scepter',
    task: 'assignment',
  },
  pl: {
    caravan: 'wagon',
    flask: 'bottle',
    glade: 'forest clearing',
    halberd: 'long axe',
    halfling: 'hobbit',
    purse: 'wallet',
    quest: 'task',
    sentinel: 'guard',
    staff: 'scepter',
    tanner: 'leather worker',
  },
  uk: {
    flask: 'bottle',
    halberd: 'long axe',
    halfling: 'hobbit',
    imp: 'little demon',
    purse: 'wallet',
    quest: 'task',
    staff: 'scepter',
    steed: 'horse',
    wagon: 'cart',
  },
  cs: {
    corruption: 'decay',
    coven: 'circle of witches',
    crypt: 'tomb',
    dungeon: 'underground',
    halberd: 'long axe',
    idol: 'statue',
    imp: 'little demon',
    lich: 'undead wizard',
    purse: 'wallet',
    quest: 'task',
    quiver: 'arrow bag',
    sage: 'wise man',
    sentinel: 'guard',
    staff: 'magic staff',
    steed: 'horse',
    tanner: 'leather worker',
    vial: 'bottle',
  },
  de: {
    halberd: 'long axe',
    lich: 'undead wizard',
    purse: 'coin pouch',
    quest: 'task',
    squire: 'young servant',
    staff: 'magic staff',
    vial: 'bottle',
  },
  es: {
    halfling: 'hobbit',
    lich: 'undead wizard',
    purse: 'coin pouch',
    quest: 'mission',
    quiver: 'arrow bag',
    staff: 'magic staff',
    tanner: 'leather worker',
  },
  fr: {
    halberd: 'long axe',
    halfling: 'hobbit',
    staff: 'scepter',
  },
};

// These are verbs too, so they are replaced only after an article, a number or an adjective
export const AMBIGUOUS_NOUNS: Words = {
  brew: 'potion',
  charm: 'amulet',
  helm: 'helmet',
  hex: 'curse',
  keep: 'fortress',
  mount: 'horse',
  ward: 'magic barrier',
};

export const LOCAL_AMBIGUOUS_NOUNS: Partial<Record<Language, Words>> = {
  ru: { chest: 'wooden chest', hollow: 'small valley', seal: 'royal seal' },
  pl: { chest: 'wooden chest', hide: 'pelt', hollow: 'small valley' },
  uk: { hide: 'pelt', hollow: 'small valley', seal: 'royal seal' },
  cs: {
    chest: 'wooden chest',
    den: 'lair',
    hide: 'pelt',
    hollow: 'small valley',
    seal: 'royal seal',
  },
  de: { chest: 'treasure chest', hide: 'pelt' },
  es: { chest: 'treasure chest' },
  fr: { chest: 'treasure chest', hide: 'pelt' },
};

// What gives away another meaning of the word
export const EXCEPTIONS: Record<string, RegExp> = {
  charm: /\b(?:charms? of|(?:his|her|your) charms?)\b/i,
  chest:
    /\b(?:(?:my|your|his|her) chest|treasure chest|breath\w*|heart|pain|wound|(?:hit|shot|struck|stabbed) .*chest)\b/i,
  helm: /\b(?:at the helm|boat|sail\w*|sea|ship|vessel)\b/i,
  hollow: /\bhollow (?:of|tree|log|voice|bones?)\b/i,
  seal: /\b(?:beach|blubber|fish|fur|ice|meat|pups?|sea|shore)\b/i,
  staff:
    /\b(?:staff (?:members?|room)|(?:castle|inn|kitchen|palace|tavern) staff|staff of the (?:castle|inn|palace|tavern))\b/i,
};

export const PHRASES: Rule[] = [
  // otherwise it means a celebration
  [/\bparty\b/gi, 'group'],
  [/\bclose window\b/gi, 'close this window'],
  [/\b(?:dragon|drake|wyrm) (?:whelp|hatchling)(s?)\b/gi, 'young dragon$1'],
  [/\b(?:wild )?boar tusk(s?)\b/gi, 'tusk$1 of a wild boar'],
  [/\bspider silk\b/gi, 'spider web'],
  [
    /(?<!\bin (?:his|her|its|my|your|our|their) )\btracks\b(?! (?:down|him|her|it|them)\b)/gi,
    'footprints',
  ],
  [
    /\btake (?=(?:it|them|(?:this|that|these|those|the|my|his|her|our)(?: (?!back|boat|bridge|path|road|ship|stairs|time|trail|tunnel|way)\w+){1,3}) to (?:[A-Z]|(?:the|my|his|her|our|your|their|an?)\b))/gi,
    'deliver ',
  ],
  [/\bpick(ed|ing)? (?=(?:\w+ )?(?:apples|berries|flowers|herbs|mushrooms)\b)/gi, 'gather$1 '],
  [/\b(?:bounty|price) on (?=(?:his|her|its|my|your|our|their) heads?\b)/gi, 'reward for '],
  [/\bbounty\b(?! hunter| of)/gi, 'reward'],
  [/\bbounties\b(?! of)/gi, 'rewards'],
  [/\bpick(ed|ing)? (?=(?:the|this|that|a|any|every|its) lock\b)/gi, 'open$1 '],
  [/\b(city|town|village|night) watch\b/gi, '$1 guard'],
  [/\b(to|can|could|will|would|must|shall) forge (?!ahead|on\b)/gi, '$1 make '],
  [
    /(?<!\b(?:a|the|that|this|your|his|her|their) )\bforged (?!by|in\b|on\b|letter|document|paper|pass|permit|signature|seal|note|map|coin)/gi,
    'made ',
  ],
  [/\bhexed\b/gi, 'cursed'],
  [/\bpitch[- ]black\b/gi, 'completely dark'],
  [/\bpotion[- ]maker(s?)\b/gi, 'alchemist$1'],
  [/\bpieces? of (gold|silver|copper|platinum)\b/gi, '$1 coins'],
  [/\b(gold|silver|copper|platinum) pieces\b/gi, '$1 coins'],
  // Stormhold Keep
  [/(?<=\b[A-Z][a-z]+ )Keep\b/g, 'Fortress'],
];

const ENCHANT: Rule = [
  /\benchant(ed)? (?=(?:it|them|the|this|that|my|your|his|her|our|their|an?)\b)/gi,
  'bewitch$1 ',
];
const ARCANE: Rule[] = [
  [/\barcane (?=(?:magic|arts?|knowledge|lore|secrets?|rituals?)\b)/gi, 'secret '],
  [/\barcane\b/gi, 'magical'],
];
const GOLD: Rule = [/(?<=\b\d+ )gold\b(?! (?:coin|piece))/gi, 'gold coins'];
// Otherwise it sounds like a bounty on the listener
const REWARD: Rule = [/\bhave a reward for (?=you\b)/gi, 'have prepared a reward for '];
const BUSINESS: Rule = [
  /(?<=\b(?:any|her|his|my|our|other|shady|some|suspicious|their|unfinished|your) )business\b(?! (?:card|partner|proposal|trip))/gi,
  'affairs',
];
const SOUNDS: Rule = [/\bsound(s?) like(?= \w)/gi, 'look$1 like'];
const WARDEN: Rule = [/\bwarden(s?) of\b/gi, 'keeper$1 of'];

// "Dwarven steel" turns into anything but "steel of the dwarves"
const getPeople = (adjective: string, people: string): Rule => [
  new RegExp(`\\b${adjective} ((?:(?:battle|war) )?\\w+)`, 'gi'),
  `$1 of the ${people}`,
];
const DWARVEN = getPeople('dwar(?:ven|vish|fish)', 'dwarves');
const GNOMISH = getPeople('gnomish', 'gnomes');
const ORCISH = getPeople('orcish', 'orcs');

export const LOCAL_PHRASES: Partial<Record<Language, Rule[]>> = {
  ru: [
    DWARVEN,
    GNOMISH,
    ORCISH,
    ENCHANT,
    ...ARCANE,
    BUSINESS,
    REWARD,
    SOUNDS,
    WARDEN,
    [/^may you (?=\w)/gi, 'I hope you will '],
    [/\blet's fight\b/gi, "let's battle"],
    [/\bsupply wagon/gi, 'supply cart'],
    [/\blift (?=(?:\w+ ){1,2}curse\b)/gi, 'take off '],
    [/\blifted (?=(?:\w+ ){1,2}curse\b)/gi, 'took off '],
    [/\bbanish (?=(?:him|her|it|them|the|this|that)\b)/gi, 'cast out '],
  ],
  pl: [
    DWARVEN,
    ENCHANT,
    GOLD,
    [/\breturn to (?=me\b)/gi, 'come back to '],
    [
      /\bdrew (?=(?:his|her|its|my|the|their) (?:axe|blade|dagger|knife|sword|weapon)s?\b)/gi,
      'pulled out ',
    ],
  ],
  uk: [DWARVEN, ORCISH, ...ARCANE, BUSINESS, GOLD, REWARD, SOUNDS, WARDEN],
  cs: [GOLD, ORCISH, [/\bbefore nightfall\b/gi, 'before dark']],
  es: [GNOMISH],
  fr: [GNOMISH],
};

// "A wooden chest" is translated better than "a chest", but nobody said it was wooden
export const ADDED_WORDS: Partial<Record<Language, Record<string, RegExp>>> = {
  ru: { chest: /деревянн\p{L}+ (?=сундук)/giu, seal: /королевск\p{L}+ (?=печат)/giu },
  pl: { chest: /drewnian\p{L}+ (?=skrzy)/giu },
  uk: { seal: /королівськ\p{L}+ (?=печат)/giu },
  cs: { chest: /dřevěn\p{L}+ (?=truhl)/giu, seal: /královsk\p{L}+ (?=peče)/giu },
  es: { chest: / del tesoro| de tesoros?/g },
  fr: { chest: / aux? trésors?/g },
};

// All forms of the wrong word and of the right one in the same order, "*" stands for any ending
// and "_" for a space.
// Both words have the same gender, so the rest of the sentence stays correct.
export type Correction = [english: RegExp, wrong: string, right: string];

export const CORRECTIONS: Partial<Record<Language, Correction[]>> = {
  ru: [
    [
      /\badventurer/i,
      'авантюрист авантюриста авантюристу авантюристом авантюристе авантюристы авантюристов авантюристам авантюристами авантюристах',
      'искатель_приключений искателя_приключений искателю_приключений искателем_приключений искателе_приключений искатели_приключений искателей_приключений искателям_приключений искателями_приключений искателях_приключений',
    ],
    [
      /\bstaff/i,
      'скипетр скипетра скипетру скипетром скипетре скипетры скипетров скипетрам скипетрами',
      'посох посоха посоху посохом посохе посохи посохов посохам посохами',
    ],
    [
      /\bhalfling/i,
      'хоббит хоббита хоббиту хоббитом хоббите хоббиты хоббитов хоббитам хоббитами',
      'полурослик полурослика полурослику полуросликом полурослике полурослики полуросликов полуросликам полуросликами',
    ],
    [
      /\bbanner/i,
      'баннер баннера баннеру баннером баннере баннеры баннеров баннерам баннерами',
      'стяг стяга стягу стягом стяге стяги стягов стягам стягами',
    ],
    [
      /\bsteward/i,
      'стюард стюарда стюарду стюардом стюарде стюарды стюардов стюардам стюардами',
      'управитель управителя управителю управителем управителе управители управителей управителям управителями',
    ],
    [
      /\bscale/i,
      'шкала шкалы шкале шкалу шкалой шкал шкалам шкалами весы весов весам весами весах чешуйок',
      'чешуйка чешуйки чешуйке чешуйку чешуйкой чешуек чешуйкам чешуйками чешуйки чешуек чешуйкам чешуйками чешуйках чешуек',
    ],
    [
      /\bcorrupt(?:ed|ion)/i,
      'коррупция коррупции коррупцию коррупцией',
      'порча порчи порчу порчей',
    ],
    [/\bcorrupt(?:ed|ion)/i, 'коррумпированн*', 'осквернённ*'],
    [/\b(?:guard|sentinel|sentry)/i, 'охранник*', 'стражник*'],
    [
      /\b(?:guard|watch)/i,
      'охрана охраны охране охрану охраной',
      'стража стражи страже стражу стражей',
    ],
  ],
  pl: [
    [
      /\bscale/i,
      'skala skali skalę skalą skale skal skalami waga wagi wagę wagą wag wagami',
      'łuska łuski łuskę łuską łuski łusek łuskami łuska łuski łuskę łuską łusek łuskami',
    ],
    [
      /\bseal/i,
      'foka foki fokę foką fok fokami',
      'pieczęć pieczęci pieczęć pieczęcią pieczęci pieczęciami',
    ],
    [/\bcorrupt(?:ed|ion)/i, 'korupcja korupcji korupcję korupcją', 'skaza skazy skazę skazą'],
    [/\bcorrupt(?:ed|ion)/i, 'skorumpowani skorumpowan*', 'skażeni skażon*'],
    [
      /\bpacks? of (?!cards|food|goods|herbs|lies|supplies)/i,
      'paczka paczki paczce paczkę paczką paczek',
      'wataha watahy watasze watahę watahą watah',
    ],
  ],
  uk: [
    [
      /\bring/i,
      'ринг рингу рингом ринзі ринги рингів рингам рингами рингах',
      'перстень персня перснем персні персні перснів персням перснями перснях',
    ],
    [
      /\badventurer/i,
      'авантюрист авантюриста авантюристу авантюристом авантюристі авантюристи авантюристів авантюристам авантюристами авантюристах',
      'шукач_пригод шукача_пригод шукачу_пригод шукачем_пригод шукачі_пригод шукачі_пригод шукачів_пригод шукачам_пригод шукачами_пригод шукачах_пригод',
    ],
    [
      /\bstaff/i,
      'скіпетр скіпетра скіпетру скіпетром скіпетри скіпетрів',
      'посох посоха посоху посохом посохи посохів',
    ],
    [
      /\bsteward/i,
      'стюард стюарда стюарду стюардом стюарди стюардів',
      'управитель управителя управителю управителем управителі управителів',
    ],
    [
      /\bscale/i,
      'шкала шкали шкалі шкалу шкалою шкал ваги ваг',
      'лусочка лусочки лусочці лусочку лусочкою лусочок лусочки лусочок',
    ],
    [
      /\bcorrupt(?:ed|ion)/i,
      'корупція корупції корупцію корупцією',
      'скверна скверни скверну скверною',
    ],
    [/\bcorrupt(?:ed|ion)/i, 'корумпован* розбещен*', 'осквернен* осквернен*'],
  ],
  cs: [
    [/\bscale/i, 'váha váhy váze váhu váhou vah', 'šupina šupiny šupině šupinu šupinou šupin'],
    [/\bsteward/i, 'stevard stevarda stevardovi stevardem', 'správce správce správci správcem'],
  ],
  de: [
    [/\bchest/i, 'schatztruhe schatztruhen schatzkiste schatzkisten', 'truhe truhen kiste kisten'],
    [/\bscale/i, '*waage *waagen skala skalen', '*schuppe *schuppen schuppe schuppen'],
    [/\bcorruption/i, 'korruption', 'verderbnis'],
  ],
  es: [[/\bscale/i, 'escala escalas balanza balanzas', 'escama escamas escama escamas']],
  fr: [
    [/\bstaff/i, 'sceptre sceptres', 'bâton bâtons'],
    [/\bscale/i, 'échelle échelles', 'écaille écailles'],
  ],
};
