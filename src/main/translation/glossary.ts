export interface ProtectedText {
  text: string;
  // returns null when the model lost or changed a placeholder
  restore: (translation: string) => string | null;
}

export function parseGlossary(glossary: string): [string, string][] {
  return (
    glossary
      .split('\n')
      .map((line) => line.split('=').map((part) => part.trim()))
      .filter(([term, translation]) => term && translation)
      .map(([term, translation]): [string, string] => [term, translation])
      // "Qeynos Guard" has to be found before "Qeynos"
      .toSorted(([a], [b]) => b.length - a.length)
  );
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function protectGlossary(text: string, glossary: [string, string][]): ProtectedText {
  const translations: string[] = [];

  const protectedText = glossary.reduce((result, [term, translation]) => {
    const isCommonWord = term === term.toLowerCase();
    const pattern = new RegExp(`(?<!\\w)${escapeRegExp(term)}(?!\\w)`, isCommonWord ? 'gi' : 'g');
    return result.replace(pattern, () => {
      translations.push(translation);
      return `XQ${translations.length}`;
    });
  }, text);

  return {
    text: protectedText,
    restore: (translation) => {
      const found = translation.match(/XQ\d+/g) ?? [];
      const isComplete =
        found.length === translations.length && new Set(found).size === translations.length;
      if (!isComplete) return null;
      return translation.replace(/XQ(\d+)/g, (_match, index) => translations[index - 1]);
    },
  };
}

export async function translateWithGlossary(
  text: string,
  glossary: string | undefined,
  translate: (text: string) => Promise<string>,
): Promise<string> {
  const names = protectGlossary(text, parseGlossary(glossary ?? ''));
  return names.restore(await translate(names.text)) ?? translate(text);
}
