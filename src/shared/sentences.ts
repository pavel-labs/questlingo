// "Mr. Smith", "J. Smith" and "I... I saw it" continue after the dots
const UNFINISHED =
  /(?:(?<!\p{L})(?:mr|mrs|ms|dr|st|sgt|lt|capt|col|gen|vs)\.|(?<!\p{L})(?!i\.)\p{Lu}\.|^\P{L}*\p{L}+(?:\.{2,}|…))$/iu;

export function splitSentences(text: string): string[] {
  const sentences: string[] = [];
  const parts = text
    .replace(/(\p{Ll}[.!?])(?=\p{Lu})/gu, '$1 ')
    .trim()
    .split(/(?<=[.!?…]["'»”)]?)\s+(?!\p{Ll})/u);

  for (const part of parts) {
    const previous = sentences.at(-1);
    if (previous && UNFINISHED.test(previous)) {
      sentences[sentences.length - 1] = `${previous} ${part}`;
    } else if (part) {
      sentences.push(part);
    }
  }
  return sentences;
}
