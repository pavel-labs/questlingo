export const LANGUAGES = {
  ru: { name: 'Русский', englishName: 'Russian' },
  pl: { name: 'Polski', englishName: 'Polish' },
  cs: { name: 'Čeština', englishName: 'Czech' },
  de: { name: 'Deutsch', englishName: 'German' },
  es: { name: 'Español', englishName: 'Spanish' },
  fr: { name: 'Français', englishName: 'French' },
};

export type Language = keyof typeof LANGUAGES;
