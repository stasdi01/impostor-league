/** Letters that don't lose their accent with Unicode decomposition. */
const SPECIAL_LETTERS: Record<string, string> = {
  đ: 'd',
  ø: 'o',
  ł: 'l',
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
  ı: 'i',
};

/** Lowercase, no accents, single spaces: "  Luka  Modrić " -> "luka modric". */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[đøłßæœı]/g, (letter) => SPECIAL_LETTERS[letter])
    .replace(/\s+/g, ' ')
    .trim();
}

/** Words of a text after normalizing, split on anything that isn't a letter or digit. */
export function textTokens(text: string): string[] {
  return normalizeText(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 0);
}

/** Number of words as a person would count them: "Real Madrid" is 2. */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
