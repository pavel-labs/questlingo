const MAX_TITLE_WORDS = 6;

export function joinLines(lines: string[]): string {
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
    .replace(/([a-z])-\n([a-z])/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

// Tesseract sometimes starts a new paragraph in the middle of a sentence
export function mergeSplitSentences(paragraphs: string[]): string[] {
  const result: string[] = [];
  for (const paragraph of paragraphs) {
    const previous = result.at(-1);
    if (previous && /[a-z,;]$/i.test(previous) && /^[a-z]/.test(paragraph)) {
      result[result.length - 1] = `${previous} ${paragraph}`;
    } else {
      result.push(paragraph);
    }
  }
  return result;
}

function getWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
}

export function formatName(text: string): string {
  return text
    .toLowerCase()
    .replace(/(?<![a-z'])[a-z]|(?<=(?<![a-z])[a-z]')[a-z]/g, (letter) => letter.toUpperCase())
    .replace(/(?<= )(?:Of|The|And)(?= )/g, (word) => word.toLowerCase());
}

export function isUpperCase(text: string): boolean {
  const letters = text.match(/[a-z]/gi) ?? [];
  const capitals = text.match(/[A-Z]/g) ?? [];
  return letters.length >= 2 && capitals.length / letters.length >= 0.8;
}

// Text in capital letters is translated badly
export function fixCapitals(text: string): string {
  if (!isUpperCase(text)) return text;
  if (getWords(text).length <= MAX_TITLE_WORDS) {
    const title = formatName(text);
    return /[.!?]$/.test(title) ? title : `${title}.`;
  }

  return text
    .toLowerCase()
    .replace(/(?:^|[.!?]["']? +)["']?[a-z]/g, (start) => start.toUpperCase())
    .replace(/\bi\b/g, 'I');
}
