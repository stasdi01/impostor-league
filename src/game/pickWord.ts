import { WordBankError } from './errors';
import { randomIndex } from './random';
import type { Random, WordEntry } from './types';

type PickWordInput = {
  /** The words that can be picked this round. */
  pool: readonly WordEntry[];
  /** Ids already used in this pool since it last reset. */
  usedIds: readonly string[];
  random: Random;
};

type PickWordResult = {
  word: WordEntry;
  /** The used ids to save for next time. */
  usedIds: string[];
};

/**
 * Picks a word that has not been used yet (PRD 4.5). When every word in the
 * pool has been used, the pool resets and all words can come up again.
 */
export function pickWord({ pool, usedIds, random }: PickWordInput): PickWordResult {
  if (pool.length === 0) {
    throw new WordBankError('EMPTY_POOL', 'There are no words for this sport and category.');
  }

  const used = new Set(usedIds);
  const unused = pool.filter((word) => !used.has(word.id));
  const resets = unused.length === 0;
  const available = resets ? pool : unused;
  const word = available[randomIndex(available.length, random)];
  const previous = resets ? [] : usedIds.filter((id) => pool.some((entry) => entry.id === id));

  return { word, usedIds: [...previous, word.id] };
}
