import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { History } from '@/game';
import { createPersistStorage } from '@/lib/storage';

type HistoryActions = {
  /** Replaces the history with the `nextHistory` the engine returned for a new round. */
  setHistory: (history: History) => void;
};

export type HistoryState = History & HistoryActions;

export const emptyHistory: History = { usedWordIds: {}, lastStarter: null };

/**
 * Used word ids per pool and the last starter (PRD 4.4, 4.5). Saved on the phone,
 * so words don't repeat and the starter changes even after the app is closed.
 */
export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      ...emptyHistory,
      setHistory: ({ usedWordIds, lastStarter }) => set({ usedWordIds, lastStarter }),
    }),
    {
      name: 'history',
      version: 1,
      storage: createPersistStorage<History>(),
      partialize: ({ usedWordIds, lastStarter }) => ({ usedWordIds, lastStarter }),
    },
  ),
);
