import { mmkvStorage } from '@/lib/storage';

import { defaultSetup, useSetupStore } from './setupStore';

const store = () => useSetupStore.getState();

const addPlayers = (...names: string[]) => names.forEach((name) => store().addPlayer(name));

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
  mmkvStorage.removeItem('setup');
});

describe('setupStore', () => {
  it('starts with the PRD defaults and no players', () => {
    expect(store()).toMatchObject({
      players: [],
      sport: 'football',
      category: 'players',
      mode: 'impostor',
      impostorCount: 1,
    });
  });

  describe('players', () => {
    it('adds a player at the end, trimmed', () => {
      addPlayers('Marko');

      expect(store().addPlayer('  Ana ')).toBeNull();
      expect(store().players).toEqual(['Marko', 'Ana']);
    });

    it('rejects a duplicate name, ignoring case', () => {
      addPlayers('Marko');

      expect(store().addPlayer('marko')).toBe('DUPLICATE_NAME');
      expect(store().players).toEqual(['Marko']);
    });

    it('rejects empty and too long names', () => {
      expect(store().addPlayer('  ')).toBe('EMPTY_NAME');
      expect(store().addPlayer('a'.repeat(21))).toBe('NAME_TOO_LONG');
      expect(store().players).toEqual([]);
    });

    it('stops at 15 players', () => {
      addPlayers(...Array.from({ length: 15 }, (_, i) => `Player ${i + 1}`));

      expect(store().addPlayer('Sixteen')).toBe('TOO_MANY_PLAYERS');
      expect(store().players).toHaveLength(15);
    });

    it('renames a player in place, trimmed', () => {
      addPlayers('Marko', 'Ana', 'Jovan');

      expect(store().renamePlayer(1, ' Mia ')).toBeNull();
      expect(store().players).toEqual(['Marko', 'Mia', 'Jovan']);
    });

    it('lets a player keep their own name in a different case', () => {
      addPlayers('Marko', 'Ana');

      expect(store().renamePlayer(1, 'ANA')).toBeNull();
      expect(store().players).toEqual(['Marko', 'ANA']);
    });

    it("rejects renaming to another player's name", () => {
      addPlayers('Marko', 'Ana');

      expect(store().renamePlayer(1, 'marko')).toBe('DUPLICATE_NAME');
      expect(store().players).toEqual(['Marko', 'Ana']);
    });

    it('removes a player and keeps the order of the others', () => {
      addPlayers('Marko', 'Ana', 'Jovan');

      store().removePlayer(1);

      expect(store().players).toEqual(['Marko', 'Jovan']);
    });
  });

  describe('options', () => {
    it('sets sport and category', () => {
      store().setSport('basketball');
      store().setCategory('mix');

      expect(store()).toMatchObject({ sport: 'basketball', category: 'mix' });
    });

    it('sets the mode', () => {
      store().setMode('different-player');

      expect(store().mode).toBe('different-player');
    });
  });

  describe('impostor count limit (PRD 4.1)', () => {
    beforeEach(() => {
      addPlayers('Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan');
    });

    it('accepts a count within the limit', () => {
      store().setImpostorCount(3);

      expect(store().impostorCount).toBe(3);
    });

    it('never goes above the limit or below one', () => {
      store().setImpostorCount(4);
      expect(store().impostorCount).toBe(3);

      store().setImpostorCount(0);
      expect(store().impostorCount).toBe(1);
    });

    it('lowers the count when the mode change lowers the limit', () => {
      store().removePlayer(5);
      store().setImpostorCount(3);

      store().setMode('different-player');

      expect(store().impostorCount).toBe(2);
    });

    it('lowers the count when removing players lowers the limit', () => {
      store().setImpostorCount(3);

      store().removePlayer(0);
      store().removePlayer(0);

      expect(store().impostorCount).toBe(2);
    });
  });

  describe('saving (PRD 5.2)', () => {
    it('saves the group and options, without the actions', () => {
      addPlayers('Marko', 'Ana', 'Jovan');
      store().setSport('basketball');

      const saved = JSON.parse(mmkvStorage.getItem('setup') as string);

      expect(saved.state).toEqual({
        players: ['Marko', 'Ana', 'Jovan'],
        sport: 'basketball',
        category: 'players',
        mode: 'impostor',
        impostorCount: 1,
      });
    });

    it('pre-fills everything from the saved setup on the next start', async () => {
      addPlayers('Marko', 'Ana', 'Jovan', 'Luka');
      store().setMode('different-player');
      const saved = mmkvStorage.getItem('setup') as string;
      // Simulate an app restart: in-memory state is gone, the saved data is still on the phone.
      useSetupStore.setState(defaultSetup);
      mmkvStorage.setItem('setup', saved);

      await useSetupStore.persist.rehydrate();

      expect(store()).toMatchObject({
        players: ['Marko', 'Ana', 'Jovan', 'Luka'],
        mode: 'different-player',
      });
    });
  });
});
