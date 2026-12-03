import type { Card, WordEntry } from './types';
import { normalizeName } from './validateSetup';

type BuildCardsInput = {
  /** Player names in seating order. */
  players: readonly string[];
  impostors: readonly string[];
  word: WordEntry;
} & ({ mode: 'impostor'; hint: string } | { mode: 'different-player'; decoy: WordEntry });

/**
 * One card per player, in the same order as the player list (the seating
 * order, PRD 4.3). The card order is never shuffled.
 */
export function buildCards(input: BuildCardsInput): Card[] {
  const impostorKeys = new Set(input.impostors.map(normalizeName));

  return input.players.map((player): Card => {
    const isImpostor = impostorKeys.has(normalizeName(player));
    if (input.mode === 'impostor') {
      return isImpostor
        ? { player, type: 'impostor', hint: input.hint }
        : { player, type: 'crewmate', word: input.word.name };
    }
    return { player, type: 'word', word: isImpostor ? input.decoy.name : input.word.name };
  });
}
