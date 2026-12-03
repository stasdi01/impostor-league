import { WordBankError, type WordBankErrorCode } from './errors';
import {
  indexWords,
  pickDecoy,
  pickHint,
  playableWords,
  usableHints,
  validDecoys,
} from './hintsAndDecoys';
import { createSeededRandom } from './random';
import { testWords } from './testing/words';
import type { WordEntry } from './types';

const wordsById = indexWords(testWords);
const modric = wordsById.get('fb-p-modric') as WordEntry;

function word(overrides: Partial<WordEntry>): WordEntry {
  return {
    id: 'fb-p-test',
    name: 'Test Player',
    sport: 'football',
    category: 'player',
    hints: ['Hint'],
    decoys: [],
    ...overrides,
  };
}

function wordBankErrorCode(fn: () => void): WordBankErrorCode | undefined {
  try {
    fn();
  } catch (error) {
    if (error instanceof WordBankError) {
      return error.code;
    }
    throw error;
  }
  return undefined;
}

describe('indexWords', () => {
  it('finds every word by id', () => {
    expect(wordsById.size).toBe(testWords.length);
    expect(wordsById.get('bb-c-lakers')?.name).toBe('Los Angeles Lakers');
  });
});

describe('usableHints', () => {
  it('drops blank hints', () => {
    expect(usableHints(word({ hints: ['Croatia', '  ', ''] }))).toEqual(['Croatia']);
  });
});

describe('validDecoys', () => {
  it('returns decoys of the same sport and category', () => {
    expect(validDecoys(modric, wordsById).map((decoy) => decoy.id)).toEqual([
      'fb-p-rakitic',
      'fb-p-kroos',
    ]);
  });

  it('skips missing ids, the word itself, other sports and other categories', () => {
    const tricky = word({
      id: 'fb-p-modric',
      decoys: ['missing', 'fb-p-modric', 'bb-p-jokic', 'fb-c-real', 'fb-p-kroos'],
    });

    expect(validDecoys(tricky, wordsById).map((decoy) => decoy.id)).toEqual(['fb-p-kroos']);
  });
});

describe('pickHint', () => {
  it('returns one of the word hints', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      expect(modric.hints).toContain(pickHint(modric, createSeededRandom(seed)));
    }
  });

  it('can return every hint', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 100; seed += 1) {
      seen.add(pickHint(modric, createSeededRandom(seed)));
    }
    expect([...seen].sort()).toEqual([...modric.hints].sort());
  });

  it('throws when the word has no usable hints', () => {
    expect(() => pickHint(word({ hints: [' '] }), () => 0)).toThrow(RangeError);
  });
});

describe('pickDecoy', () => {
  it('returns a valid decoy, never the word itself', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const decoy = pickDecoy(modric, wordsById, createSeededRandom(seed));
      expect(decoy.id).not.toBe(modric.id);
      expect(decoy.sport).toBe(modric.sport);
      expect(decoy.category).toBe(modric.category);
    }
  });

  it('can return every valid decoy', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 100; seed += 1) {
      seen.add(pickDecoy(modric, wordsById, createSeededRandom(seed)).id);
    }
    expect([...seen].sort()).toEqual(['fb-p-kroos', 'fb-p-rakitic']);
  });

  it('throws when the word has no valid decoys', () => {
    expect(() => pickDecoy(word({ decoys: ['bb-p-jokic'] }), wordsById, () => 0)).toThrow(
      RangeError,
    );
  });
});

describe('playableWords', () => {
  const withHint = word({ id: 'fb-p-a', hints: ['Hint'], decoys: [] });
  const withDecoy = word({ id: 'fb-p-b', hints: [], decoys: ['fb-p-a'] });
  const smallIndex = indexWords([withHint, withDecoy]);

  it('Impostor mode keeps only words with a hint', () => {
    expect(playableWords([withHint, withDecoy], 'impostor', smallIndex)).toEqual([withHint]);
  });

  it('Different player mode keeps only words with a valid decoy', () => {
    expect(playableWords([withHint, withDecoy], 'different-player', smallIndex)).toEqual([
      withDecoy,
    ]);
  });

  it('throws NO_WORDS_WITH_HINTS in Impostor mode when no word has a hint', () => {
    expect(wordBankErrorCode(() => playableWords([withDecoy], 'impostor', smallIndex))).toBe(
      'NO_WORDS_WITH_HINTS',
    );
  });

  it('throws NO_WORDS_WITH_DECOYS in Different player mode when no word has a valid decoy', () => {
    expect(wordBankErrorCode(() => playableWords([withHint], 'different-player', smallIndex))).toBe(
      'NO_WORDS_WITH_DECOYS',
    );
  });

  it('throws EMPTY_POOL when the pool has no words', () => {
    expect(wordBankErrorCode(() => playableWords([], 'impostor', smallIndex))).toBe('EMPTY_POOL');
  });

  it('returns no code when the pool is playable', () => {
    expect(
      wordBankErrorCode(() => playableWords([withHint], 'impostor', smallIndex)),
    ).toBeUndefined();
  });
});
