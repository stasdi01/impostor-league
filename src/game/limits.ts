import type { Mode } from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 15;
export const MIN_IMPOSTORS = 1;
const MAX_IMPOSTORS_ANY_MODE = 3;

/**
 * Most impostors allowed for a mode and player count (PRD 4.1).
 * Impostor mode: min(3, players - 2). Different player mode: min(3, floor((players - 1) / 2)).
 */
export function maxImpostors(mode: Mode, playerCount: number): number {
  const byPlayers = mode === 'impostor' ? playerCount - 2 : Math.floor((playerCount - 1) / 2);
  return Math.min(MAX_IMPOSTORS_ANY_MODE, byPlayers);
}

/**
 * Keeps an impostor count inside the limits for a mode and player count (PRD 4.1):
 * lowered to the most allowed when it is above, and never below one.
 */
export function clampImpostorCount(mode: Mode, playerCount: number, impostorCount: number): number {
  return Math.max(MIN_IMPOSTORS, Math.min(impostorCount, maxImpostors(mode, playerCount)));
}
