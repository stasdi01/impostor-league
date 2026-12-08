/**
 * Up to two capital letters for a name's avatar: the first letters of the first two words
 * ("Ana Marija" is "AM"), or the first two letters of a single word ("Jovan" is "JO").
 */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    words.length >= 2
      ? [Array.from(words[0]!)[0], Array.from(words[1]!)[0]]
      : Array.from(words[0] ?? '').slice(0, 2);
  return letters.join('').toLocaleUpperCase();
}
