import { getPool, poolKey } from './pools';
import { testWords } from './testing/words';

const ids = (words: { id: string }[]) => words.map((word) => word.id).sort();

describe('poolKey', () => {
  it('combines sport and setup category', () => {
    expect(poolKey('football', 'players')).toBe('football/players');
    expect(poolKey('basketball', 'mix')).toBe('basketball/mix');
  });

  it('gives Mix its own key, separate from players and clubs', () => {
    const keys = new Set([
      poolKey('football', 'players'),
      poolKey('football', 'clubs'),
      poolKey('football', 'mix'),
    ]);

    expect(keys.size).toBe(3);
  });
});

describe('getPool', () => {
  it('returns only players of the selected sport', () => {
    expect(ids(getPool(testWords, 'football', 'players'))).toEqual([
      'fb-p-kroos',
      'fb-p-modric',
      'fb-p-rakitic',
    ]);
  });

  it('returns only clubs of the selected sport', () => {
    expect(ids(getPool(testWords, 'basketball', 'clubs'))).toEqual(['bb-c-celtics', 'bb-c-lakers']);
  });

  it('mixes players and clubs of the selected sport only', () => {
    const pool = getPool(testWords, 'football', 'mix');

    expect(ids(pool)).toEqual([
      'fb-c-barca',
      'fb-c-real',
      'fb-p-kroos',
      'fb-p-modric',
      'fb-p-rakitic',
    ]);
    expect(pool.every((word) => word.sport === 'football')).toBe(true);
  });

  it('returns an empty pool when there are no matching words', () => {
    expect(getPool([], 'football', 'mix')).toEqual([]);
  });
});
