import type { PoolKey, SetupCategory, Sport, WordCategory, WordEntry } from './types';

/** Key for a pool's word history, e.g. `football/mix`. Mix has its own history. */
export function poolKey(sport: Sport, category: SetupCategory): PoolKey {
  return `${sport}/${category}`;
}

const WORD_CATEGORIES: Record<SetupCategory, readonly WordCategory[]> = {
  players: ['player'],
  clubs: ['club'],
  mix: ['player', 'club'],
};

/**
 * Words for a sport and setup category. Mix = players and clubs of the selected
 * sport only, never across sports.
 */
export function getPool(
  words: readonly WordEntry[],
  sport: Sport,
  category: SetupCategory,
): WordEntry[] {
  const allowed = WORD_CATEGORIES[category];
  return words.filter((word) => word.sport === sport && allowed.includes(word.category));
}
