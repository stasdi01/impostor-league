import { randomIndex } from './random';
import type { Random } from './types';

/**
 * Fisher–Yates shuffle. Returns a new list and leaves the input unchanged.
 * Never use `sort(() => Math.random() - 0.5)`: it is biased.
 */
export function shuffle<T>(list: readonly T[], random: Random): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1, random);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
