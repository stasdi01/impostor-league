import {
  MAX_PLAYERS,
  MIN_IMPOSTORS,
  MIN_PLAYERS,
  clampImpostorCount,
  impostorRange,
  maxImpostors,
} from './limits';
import type { Mode } from './types';

const playerCounts = Array.from(
  { length: MAX_PLAYERS - MIN_PLAYERS + 1 },
  (_, i) => MIN_PLAYERS + i,
);
const modes: Mode[] = ['impostor', 'different-player'];

describe('maxImpostors', () => {
  it.each([
    [3, 1],
    [4, 2],
    [5, 3],
    [6, 3],
    [7, 3],
    [8, 3],
    [9, 3],
    [10, 3],
    [11, 3],
    [12, 3],
    [13, 3],
    [14, 3],
    [15, 3],
  ])('Impostor mode with %i players allows %i', (players, expected) => {
    expect(maxImpostors('impostor', players)).toBe(expected);
  });

  it.each([
    [3, 1],
    [4, 1],
    [5, 2],
    [6, 2],
    [7, 3],
    [8, 3],
    [9, 3],
    [10, 3],
    [11, 3],
    [12, 3],
    [13, 3],
    [14, 3],
    [15, 3],
  ])('Different player mode with %i players allows %i', (players, expected) => {
    expect(maxImpostors('different-player', players)).toBe(expected);
  });

  it('always allows at least one impostor', () => {
    for (const mode of modes) {
      for (const players of playerCounts) {
        expect(maxImpostors(mode, players)).toBeGreaterThanOrEqual(MIN_IMPOSTORS);
      }
    }
  });

  it('always leaves at least 2 non-impostors, so the starter can change each round', () => {
    for (const mode of modes) {
      for (const players of playerCounts) {
        expect(players - maxImpostors(mode, players)).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('clampImpostorCount', () => {
  it('keeps a count that is within the limit', () => {
    expect(clampImpostorCount('impostor', 6, 2)).toBe(2);
  });

  it('lowers a count above the limit to the limit, for every mode and player count', () => {
    for (const mode of modes) {
      for (const players of playerCounts) {
        expect(clampImpostorCount(mode, players, 3)).toBe(Math.min(3, maxImpostors(mode, players)));
      }
    }
  });

  it('lowers 2 impostors to 1 when switching to Different player mode with 4 players', () => {
    expect(clampImpostorCount('impostor', 4, 2)).toBe(2);
    expect(clampImpostorCount('different-player', 4, 2)).toBe(1);
  });

  it('never goes below one impostor', () => {
    expect(clampImpostorCount('impostor', 6, 0)).toBe(MIN_IMPOSTORS);
    expect(clampImpostorCount('different-player', 2, 1)).toBe(MIN_IMPOSTORS);
  });
});

describe('impostorRange', () => {
  it('goes from one to maxImpostors for every mode and player count from 3 to 15', () => {
    for (const mode of modes) {
      for (const players of playerCounts) {
        expect(impostorRange(mode, players)).toEqual({ min: 1, max: maxImpostors(mode, players) });
      }
    }
  });

  it('still offers one impostor before there are enough players', () => {
    for (const mode of modes) {
      for (const players of [0, 1, 2]) {
        expect(impostorRange(mode, players)).toEqual({ min: 1, max: 1 });
      }
    }
  });
});
