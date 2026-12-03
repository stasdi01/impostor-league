import { createSeededRandom, randomIndex } from './random';

describe('createSeededRandom', () => {
  it('gives the same sequence for the same seed', () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);

    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
  });

  it('gives a different sequence for a different seed', () => {
    const a = createSeededRandom(1);
    const b = createSeededRandom(2);

    expect(Array.from({ length: 5 }, a)).not.toEqual(Array.from({ length: 5 }, b));
  });

  it('returns numbers in [0, 1)', () => {
    const random = createSeededRandom(7);

    for (let i = 0; i < 10_000; i += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('randomIndex', () => {
  it('maps the random value to an index in range', () => {
    expect(randomIndex(4, () => 0)).toBe(0);
    expect(randomIndex(4, () => 0.5)).toBe(2);
    expect(randomIndex(4, () => 0.999_999)).toBe(3);
  });

  it('reaches every index over many seeded draws', () => {
    const random = createSeededRandom(3);
    const seen = new Set<number>();

    for (let i = 0; i < 1_000; i += 1) {
      seen.add(randomIndex(5, random));
    }

    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it.each([0, -1, 2.5, Number.NaN])('rejects the length %p', (length) => {
    expect(() => randomIndex(length, () => 0)).toThrow(RangeError);
  });
});
