export function applyCorrections(text: string, corrections: string): string {
  return corrections.split('\n').reduce((result, line) => {
    const separator = line.indexOf('=');
    if (separator < 1) return result;

    const from = line.slice(0, separator).trim();
    const to = line.slice(separator + 1).trim();
    return from ? result.replaceAll(from, to) : result;
  }, text);
}
