import { createMMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** The app's on-device key-value store. Everything saved stays on the phone. */
const mmkv = createMMKV({ id: 'impostor-league' });

/** MMKV as a Zustand `StateStorage`. MMKV is synchronous, so saved stores load instantly. */
export const mmkvStorage: StateStorage<void> = {
  getItem: (name) => mmkv.getString(name) ?? null,
  setItem: (name, value) => {
    mmkv.set(name, value);
  },
  removeItem: (name) => {
    mmkv.remove(name);
  },
};

/** Storage for Zustand's `persist` middleware: JSON in MMKV. */
export function createPersistStorage<S>() {
  return createJSONStorage<S, void>(() => mmkvStorage);
}
