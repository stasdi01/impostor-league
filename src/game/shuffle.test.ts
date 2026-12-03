import { createSeededRandom } from './random';
import { shuffle } from './shuffle';

describe('shuffle', () => {
  it('keeps every item exactly once', () => {
    const list = ['Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan'];

    const result = shuffle(list, createSeededRandom(1));

    expect([...result].sort()).toEqual([...list].sort());
  });

  it('does not change the input list', () => {
    const list = ['a', 'b', 'c', 'd'];

    shuffle(list, createSeededRandom(1));

    expect(list).toEqual(['a', 'b', 'c', 'd']);
  });

  it('gives the same order for the same seed', () => {
    const list = [1, 2, 3, 4, 5, 6, 7, 8];

    expect(shuffle(list, createSeededRandom(9))).toEqual(shuffle(list, createSeededRandom(9)));
  });

  it('handles empty and single-item lists', () => {
    expect(shuffle([], createSeededRandom(1))).toEqual([]);
    expect(shuffle(['only'], createSeededRandom(1))).toEqual(['only']);
  });

  it('puts every item in every position about equally often', () => {
    const size = 5;
    const runs = 50_000;
    const expected = runs / size;
    const counts = Array.from({ length: size }, () => new Array<number>(size).fill(0));
    const random = createSeededRandom(2026);
    const list = Array.from({ length: size }, (_, i) => i);

    for (let run = 0; run < runs; run += 1) {
      shuffle(list, random).forEach((item, position) => {
        counts[item][position] += 1;
      });
    }

    for (const row of counts) {
      for (const count of row) {
        expect(Math.abs(count - expected) / expected).toBeLessThan(0.05);
      }
    }
  });

  it('gives all 6 orders of 3 items about equally often', () => {
    const runs = 60_000;
    const random = createSeededRandom(17);
    const counts = new Map<string, number>();

    for (let run = 0; run < runs; run += 1) {
      const key = shuffle(['a', 'b', 'c'], random).join('');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    expect(counts.size).toBe(6);
    for (const count of counts.values()) {
      expect(Math.abs(count - runs / 6) / (runs / 6)).toBeLessThan(0.05);
    }
  });
});
