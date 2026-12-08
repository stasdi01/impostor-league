import type { Mode, WordEntry } from '@/game';

/** Mode name shown above the player's name on the card screen. */
export function modeLabel(mode: Mode): string {
  return mode === 'impostor' ? 'Impostor mode' : 'Different player';
}

/** What kind of word it is, shown under the word: "Football · player", "Basketball · team". */
export function wordInfo(word: Pick<WordEntry, 'sport' | 'category'>): string {
  const sport = word.sport === 'football' ? 'Football' : 'Basketball';
  if (word.category === 'player') {
    return `${sport} · player`;
  }
  return `${sport} · ${word.sport === 'basketball' ? 'team' : 'club'}`;
}

/** Names in a sentence: "Jovan", "Jovan and Mia", "Jovan, Mia and Luka". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) {
    return names[0] ?? '';
  }
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
