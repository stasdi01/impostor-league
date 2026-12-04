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
