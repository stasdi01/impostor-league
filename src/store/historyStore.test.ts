import type { History } from '@/game';
import { mmkvStorage } from '@/lib/storage';

import { emptyHistory, useHistoryStore } from './historyStore';

const store = () => useHistoryStore.getState();

const played: History = {
  usedWordIds: { 'football/players': ['fb-p-modric'] },
  lastStarter: 'Ana',
};

beforeEach(() => {
  useHistoryStore.setState(emptyHistory);
  mmkvStorage.removeItem('history');
});

describe('historyStore', () => {
  it('starts with no used words and no last starter', () => {
    expect(store()).toMatchObject({ usedWordIds: {}, lastStarter: null });
  });

  it('replaces the history with the next one from the engine', () => {
    store().setHistory(played);

    expect(store()).toMatchObject(played);
  });

  it('keeps the history after an app restart', async () => {
    store().setHistory(played);
    const saved = mmkvStorage.getItem('history') as string;
    // Simulate an app restart: in-memory state is gone, the saved data is still on the phone.
    useHistoryStore.setState(emptyHistory);
    mmkvStorage.setItem('history', saved);

    await useHistoryStore.persist.rehydrate();

    expect(store()).toMatchObject(played);
  });
});
