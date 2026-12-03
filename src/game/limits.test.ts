import { MAX_PLAYERS, MIN_IMPOSTORS, MIN_PLAYERS, maxImpostors } from './limits';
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
