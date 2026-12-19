// "$1" in the replacement stands for the first group, as in String.replace
export type Rule = [pattern: RegExp, replacement: string];

// "200 gold" has nothing to capitalize
export function capitalize(text: string) {
  return text.replace(/^[^\p{L}\d]*\p{L}/u, (start) => start.toUpperCase());
}

export function matchCase(text: string, sample: string) {
  return /^[^\p{L}]*\p{Lu}/u.test(sample) ? capitalize(text) : text;
}

export function replace(text: string, [pattern, replacement]: Rule) {
  return text.replace(pattern, (found, ...args) => {
    const result = replacement.replace(/\$(\d)/g, (_match, index) => args[index - 1] ?? '');
    return matchCase(result, found);
  });
}
