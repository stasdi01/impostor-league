import { create } from 'zustand';

import { createRound, type Random, type Round } from '@/game';
import { allWords } from '@/data/wordBank';

import { useHistoryStore } from './historyStore';
import { useSetupStore } from './setupStore';

type RoundData = {
  /** The round being played, or null when no round is running. */
  round: Round | null;
  /** Whose card is showing, as an index into `round.cards` (seating order). */
  cardIndex: number;
  /** True once the current card was revealed, so "Done" can show (PRD 5.4). */
  revealedOnce: boolean;
  /** True once Who starts has shown the starter, so the spin never runs again (PRD 4.4). */
  starterShown: boolean;
};

type RoundActions = {
  /**
   * Starts a new round from the saved setup and history, and saves the next history.
   * `random` is only passed in by tests; the app uses Math.random.
   */
  startRound: (random?: Random) => void;
  markRevealed: () => void;
  markStarterShown: () => void;
  /** Moves to the next player's card. Returns false when the last card is done. */
  nextCard: () => boolean;
  endRound: () => void;
};

export type RoundState = RoundData & RoundActions;

const noRound: RoundData = { round: null, cardIndex: 0, revealedOnce: false, starterShown: false };

/** The round in progress (PRD 9.3). Kept in memory only, never saved. */
export const useRoundStore = create<RoundState>()((set, get) => ({
  ...noRound,

  startRound: (random = Math.random) => {
    const { players, sport, category, mode, impostorCount } = useSetupStore.getState();
    const { usedWordIds, lastStarter } = useHistoryStore.getState();
    const { round, nextHistory } = createRound({
      setup: { players, sport, category, mode, impostorCount },
      history: { usedWordIds, lastStarter },
      words: allWords,
      random,
    });
    useHistoryStore.getState().setHistory(nextHistory);
    set({ round, cardIndex: 0, revealedOnce: false, starterShown: false });
  },

  markRevealed: () => set({ revealedOnce: true }),

  markStarterShown: () => set({ starterShown: true }),

  nextCard: () => {
    const { round, cardIndex } = get();
    if (round === null || cardIndex >= round.cards.length - 1) {
      return false;
    }
    set({ cardIndex: cardIndex + 1, revealedOnce: false });
    return true;
  },

  endRound: () => set(noRound),
}));
