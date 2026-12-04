import { InvalidSetupError, type SetupErrorCode } from './errors';
import { MAX_PLAYERS, MIN_IMPOSTORS, MIN_PLAYERS, maxImpostors } from './limits';
import type { Setup } from './types';

export const MAX_NAME_LENGTH = 20;

/** Name as it is compared for duplicates: trimmed and case-insensitive. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export type PlayerNameProblem = Extract<
  SetupErrorCode,
  'EMPTY_NAME' | 'NAME_TOO_LONG' | 'DUPLICATE_NAME'
>;

/**
 * Checks one player name against the names already in the list (PRD 5.2):
 * trimmed, 1–20 characters, no duplicates (case-insensitive).
 * When renaming, leave the player's own current name out of `otherNames`.
 * Returns the problem, or null if the name is fine.
 */
export function checkPlayerName(
  name: string,
  otherNames: readonly string[],
): PlayerNameProblem | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'EMPTY_NAME';
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return 'NAME_TOO_LONG';
  }
  const key = normalizeName(name);
  if (otherNames.some((other) => normalizeName(other) === key)) {
    return 'DUPLICATE_NAME';
  }
  return null;
}

const nameProblemMessages: Record<PlayerNameProblem, string> = {
  EMPTY_NAME: 'Player names cannot be empty.',
  NAME_TOO_LONG: `Player names can have at most ${MAX_NAME_LENGTH} characters.`,
  DUPLICATE_NAME: 'Two players have the same name.',
};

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

  players.forEach((name, index) => {
    const problem = checkPlayerName(name, players.slice(0, index));
    if (problem !== null) {
      throw new InvalidSetupError(problem, nameProblemMessages[problem]);
    }
  });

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
