import { InvalidSetupError } from './errors';
import { MAX_PLAYERS, MIN_IMPOSTORS, MIN_PLAYERS, maxImpostors } from './limits';
import type { Setup } from './types';

export const MAX_NAME_LENGTH = 20;

/** Name as it is compared for duplicates: trimmed and case-insensitive. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

/** Throws an InvalidSetupError if the setup can't be played (PRD 4.1 and 5.2). */
export function validateSetup(setup: Setup): void {
  const { players, mode, impostorCount } = setup;

  if (players.length < MIN_PLAYERS) {
    throw new InvalidSetupError(
      'TOO_FEW_PLAYERS',
      `Need at least ${MIN_PLAYERS} players, got ${players.length}.`,
    );
  }
  if (players.length > MAX_PLAYERS) {
    throw new InvalidSetupError(
      'TOO_MANY_PLAYERS',
      `At most ${MAX_PLAYERS} players, got ${players.length}.`,
    );
  }

  const seen = new Set<string>();
  for (const name of players) {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      throw new InvalidSetupError('EMPTY_NAME', 'Player names cannot be empty.');
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      throw new InvalidSetupError(
        'NAME_TOO_LONG',
        `Player names can have at most ${MAX_NAME_LENGTH} characters.`,
      );
    }
    const key = normalizeName(name);
    if (seen.has(key)) {
      throw new InvalidSetupError('DUPLICATE_NAME', 'Two players have the same name.');
    }
    seen.add(key);
  }

  if (!Number.isInteger(impostorCount)) {
    throw new InvalidSetupError(
      'INVALID_IMPOSTOR_COUNT',
      `The number of impostors must be a whole number, got ${impostorCount}.`,
    );
  }
  if (impostorCount < MIN_IMPOSTORS) {
    throw new InvalidSetupError(
      'TOO_FEW_IMPOSTORS',
      `Need at least ${MIN_IMPOSTORS} impostor, got ${impostorCount}.`,
    );
  }
  const max = maxImpostors(mode, players.length);
  if (impostorCount > max) {
    throw new InvalidSetupError(
      'TOO_MANY_IMPOSTORS',
      `At most ${max} impostors with ${players.length} players in this mode, got ${impostorCount}.`,
    );
  }
}
