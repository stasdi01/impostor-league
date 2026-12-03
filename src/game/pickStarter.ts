import { randomIndex } from './random';
import type { Random } from './types';
import { normalizeName } from './validateSetup';

type PickStarterInput = {
  /** Player names in seating order. */
  players: readonly string[];
  /** Names of this round's impostors. */
  impostors: readonly string[];
  /** Who started the previous round, if anyone. */
  lastStarter: string | null;
  random: Random;
};

/**
 * Picks who gives the first clue (PRD 4.4). Never an impostor, and not the
 * previous starter when at least 2 non-impostors can start.
 */
export function pickStarter({ players, impostors, lastStarter, random }: PickStarterInput): string {
  const impostorKeys = new Set(impostors.map(normalizeName));
  const candidates = players.filter((name) => !impostorKeys.has(normalizeName(name)));

  if (candidates.length === 0) {
    throw new RangeError('pickStarter needs at least one player who is not an impostor.');
  }

  const lastKey = lastStarter === null ? null : normalizeName(lastStarter);
  const withoutLast =
    candidates.length >= 2
      ? candidates.filter((name) => normalizeName(name) !== lastKey)
      : candidates;

  return withoutLast[randomIndex(withoutLast.length, random)];
}
