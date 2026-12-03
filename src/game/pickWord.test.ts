import { WordBankError } from './errors';
import { pickWord } from './pickWord';
import { getPool } from './pools';
import { createSeededRandom } from './random';
import { testWords } from './testing/words';

const pool = getPool(testWords, 'football', 'mix');

describe('pickWord', () => {
  it('never repeats a word until every word in the pool has been used', () => {
    const random = createSeededRandom(5);
    let usedIds: string[] = [];
    const picked: string[] = [];

    for (let i = 0; i < pool.length; i += 1) {
      const result = pickWord({ pool, usedIds, random });
      picked.push(result.word.id);
      usedIds = result.usedIds;
    }

    expect(new Set(picked).size).toBe(pool.length);
    expect([...usedIds].sort()).toEqual(pool.map((word) => word.id).sort());
  });

  it('resets the pool once every word has been used', () => {
    const random = createSeededRandom(8);
    const allIds = pool.map((word) => word.id);

    const result = pickWord({ pool, usedIds: allIds, random });

    expect(allIds).toContain(result.word.id);
    expect(result.usedIds).toEqual([result.word.id]);
  });

  it('goes through the whole pool again after a reset without repeats', () => {
    const random = createSeededRandom(21);
    let usedIds: string[] = [];
    const rounds: string[] = [];

    for (let i = 0; i < pool.length * 3; i += 1) {
      const result = pickWord({ pool, usedIds, random });
      rounds.push(result.word.id);
      usedIds = result.usedIds;
    }

    for (let cycle = 0; cycle < 3; cycle += 1) {
      const slice = rounds.slice(cycle * pool.length, (cycle + 1) * pool.length);
      expect(new Set(slice).size).toBe(pool.length);
    }
  });

  it('only picks from the unused words', () => {
    const usedIds = pool.filter((word) => word.id !== 'fb-c-real').map((word) => word.id);

    for (let seed = 0; seed < 50; seed += 1) {
      expect(pickWord({ pool, usedIds, random: createSeededRandom(seed) }).word.id).toBe(
        'fb-c-real',
      );
    }
  });

  it('forgets used ids that are no longer in the pool', () => {
    const result = pickWord({ pool, usedIds: ['removed-word'], random: () => 0 });

    expect(result.usedIds).toEqual([result.word.id]);
  });

  it('throws EMPTY_POOL when the pool has no words', () => {
    let error: unknown;
    try {
      pickWord({ pool: [], usedIds: [], random: () => 0 });
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(WordBankError);
    expect((error as WordBankError).code).toBe('EMPTY_POOL');
  });
});

describe('WordBankError', () => {
  it('is an Error with a name and a code', () => {
    const error = new WordBankError('NO_WORDS_WITH_DECOYS', 'message');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('WordBankError');
    expect(error.code).toBe('NO_WORDS_WITH_DECOYS');
  });
});
