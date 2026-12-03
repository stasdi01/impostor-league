import { WordBankError } from './errors';
import { randomIndex } from './random';
import type { Mode, Random, WordEntry } from './types';

export type WordsById = ReadonlyMap<string, WordEntry>;

export function indexWords(words: readonly WordEntry[]): WordsById {
  return new Map(words.map((word) => [word.id, word]));
}

/** Hints that are not blank. */
export function usableHints(word: WordEntry): string[] {
  return word.hints.filter((hint) => hint.trim().length > 0);
}

/**
 * Decoys that can really be used for a word: they exist, are not the word
 * itself, and have the same sport and category (PRD 4.2).
 */
export function validDecoys(word: WordEntry, wordsById: WordsById): WordEntry[] {
  return word.decoys
    .map((id) => wordsById.get(id))
    .filter(
      (decoy): decoy is WordEntry =>
        decoy !== undefined &&
        decoy.id !== word.id &&
        decoy.sport === word.sport &&
        decoy.category === word.category,
    );
}

/** Impostor mode: a random hint for the word. */
export function pickHint(word: WordEntry, random: Random): string {
  const hints = usableHints(word);
  if (hints.length === 0) {
    throw new RangeError(`The word ${word.id} has no hints.`);
  }
  return hints[randomIndex(hints.length, random)];
}

/** Different player mode: a random valid decoy for the word. */
export function pickDecoy(word: WordEntry, wordsById: WordsById, random: Random): WordEntry {
  const decoys = validDecoys(word, wordsById);
  if (decoys.length === 0) {
    throw new RangeError(`The word ${word.id} has no valid decoys.`);
  }
  return decoys[randomIndex(decoys.length, random)];
}

/**
 * Words in the pool that can be played in this mode: Impostor mode needs at
 * least one hint, Different player mode at least one valid decoy.
 * Throws a WordBankError when none are left.
 */
export function playableWords(
  pool: readonly WordEntry[],
  mode: Mode,
  wordsById: WordsById,
): WordEntry[] {
  if (pool.length === 0) {
    throw new WordBankError('EMPTY_POOL', 'There are no words for this sport and category.');
  }
  if (mode === 'impostor') {
    const playable = pool.filter((word) => usableHints(word).length > 0);
    if (playable.length === 0) {
      throw new WordBankError(
        'NO_WORDS_WITH_HINTS',
        'No word in this pool has a hint, so Impostor mode cannot be played.',
      );
    }
    return playable;
  }
  const playable = pool.filter((word) => validDecoys(word, wordsById).length > 0);
  if (playable.length === 0) {
    throw new WordBankError(
      'NO_WORDS_WITH_DECOYS',
      'No word in this pool has a valid decoy, so Different player mode cannot be played.',
    );
  }
  return playable;
}
