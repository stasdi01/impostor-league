import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createPersistStorage, mmkvStorage } from './storage';

describe('mmkvStorage', () => {
  afterEach(() => {
    mmkvStorage.removeItem('test-key');
  });

  it('returns null for a key that was never saved', () => {
    expect(mmkvStorage.getItem('test-key')).toBeNull();
  });

  it('saves and reads back a value', () => {
    mmkvStorage.setItem('test-key', 'hello');

    expect(mmkvStorage.getItem('test-key')).toBe('hello');
  });

  it('removes a saved value', () => {
    mmkvStorage.setItem('test-key', 'hello');
    mmkvStorage.removeItem('test-key');

    expect(mmkvStorage.getItem('test-key')).toBeNull();
  });
});

describe('createPersistStorage', () => {
  type CounterState = { count: number; increment: () => void };

  const createCounterStore = () =>
    create<CounterState>()(
      persist(
        (set) => ({
          count: 0,
          increment: () => set((state) => ({ count: state.count + 1 })),
        }),
        { name: 'test-counter', storage: createPersistStorage<CounterState>() },
      ),
    );

  afterEach(() => {
    mmkvStorage.removeItem('test-counter');
  });

  it('keeps a store value for the next app start', () => {
    createCounterStore().getState().increment();

    const restarted = createCounterStore();

    expect(restarted.getState().count).toBe(1);
  });
});
