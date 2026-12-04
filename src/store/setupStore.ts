import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  MAX_PLAYERS,
  checkPlayerName,
  clampImpostorCount,
  type Mode,
  type PlayerNameProblem,
  type Setup,
  type SetupCategory,
  type Sport,
} from '@/game';
import { createPersistStorage } from '@/lib/storage';

/** Why a player could not be added or renamed. */
export type PlayerChangeProblem = PlayerNameProblem | 'TOO_MANY_PLAYERS';

type SetupActions = {
  /** Adds a player at the end of the list. Returns the problem, or null when added. */
  addPlayer: (name: string) => PlayerChangeProblem | null;
  /** Renames the player at `index`. Returns the problem, or null when renamed. */
  renamePlayer: (index: number, name: string) => PlayerNameProblem | null;
  removePlayer: (index: number) => void;
  setSport: (sport: Sport) => void;
  setCategory: (category: SetupCategory) => void;
  setMode: (mode: Mode) => void;
  setImpostorCount: (impostorCount: number) => void;
};

export type SetupState = Setup & SetupActions;

/** The setup for a first-time player (PRD 4.1 defaults). */
export const defaultSetup: Setup = {
  players: [],
  sport: 'football',
  category: 'players',
  mode: 'impostor',
  impostorCount: 1,
};

/** Keeps the impostor count inside the limit after the mode or player list changes (PRD 4.1). */
const withClampedCount = (state: Setup, change: Partial<Setup>): Partial<Setup> => {
  const next = { ...state, ...change };
  return {
    ...change,
    impostorCount: clampImpostorCount(next.mode, next.players.length, next.impostorCount),
  };
};

/** The group and options from Setup. Saved on the phone and pre-filled next time (PRD 5.2). */
export const useSetupStore = create<SetupState>()(
  persist(
    (set, get) => ({
      ...defaultSetup,

      addPlayer: (name) => {
        const { players } = get();
        if (players.length >= MAX_PLAYERS) {
          return 'TOO_MANY_PLAYERS';
        }
        const problem = checkPlayerName(name, players);
        if (problem === null) {
          set((state) => withClampedCount(state, { players: [...players, name.trim()] }));
        }
        return problem;
      },

      renamePlayer: (index, name) => {
        const { players } = get();
        const others = players.filter((_, i) => i !== index);
        const problem = checkPlayerName(name, others);
        if (problem === null) {
          set({ players: players.map((player, i) => (i === index ? name.trim() : player)) });
        }
        return problem;
      },

      removePlayer: (index) =>
        set((state) =>
          withClampedCount(state, { players: state.players.filter((_, i) => i !== index) }),
        ),

      setSport: (sport) => set({ sport }),
      setCategory: (category) => set({ category }),
      setMode: (mode) => set((state) => withClampedCount(state, { mode })),
      setImpostorCount: (impostorCount) =>
        set((state) => withClampedCount(state, { impostorCount })),
    }),
    {
      name: 'setup',
      version: 1,
      storage: createPersistStorage<Setup>(),
      partialize: ({ players, sport, category, mode, impostorCount }) => ({
        players,
        sport,
        category,
        mode,
        impostorCount,
      }),
    },
  ),
);
