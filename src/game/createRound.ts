import { buildCards } from './buildCards';
import { indexWords, pickDecoy, pickHint, playableWords } from './hintsAndDecoys';
import { pickStarter } from './pickStarter';
import { pickWord } from './pickWord';
import { getPool, poolKey } from './pools';
import { shuffle } from './shuffle';
import type { History, Random, Round, Setup, WordEntry } from './types';
import { normalizeName, validateSetup } from './validateSetup';

type CreateRoundInput = {
  setup: Setup;
  history: History;
  /** The whole word bank. The engine picks the pool for the setup's sport and category. */
  words: readonly WordEntry[];
  random: Random;
};

type CreateRoundResult = {
  round: Round;
  /** History to save for the next round. The input history is not changed. */
  nextHistory: History;
};

/**
 * Creates a full round (PRD 9.2): picks the word, the impostors, the hint or
 * decoy and the starter, and builds every player's card.
 * Throws InvalidSetupError for a setup that can't be played, and WordBankError
 * when the pool has no usable word for the mode.
 */
export function createRound({
  setup,
  history,
  words,
  random,
}: CreateRoundInput): CreateRoundResult {
  validateSetup(setup);
  const { players, sport, category, mode, impostorCount } = setup;

  const wordsById = indexWords(words);
  const playable = playableWords(getPool(words, sport, category), mode, wordsById);
  const key = poolKey(sport, category);
  const { word, usedIds } = pickWord({
    pool: playable,
    usedIds: history.usedWordIds[key] ?? [],
    random,
  });

  const chosen = new Set(shuffle(players, random).slice(0, impostorCount).map(normalizeName));
  const impostors = players.filter((player) => chosen.has(normalizeName(player)));
  const starter = pickStarter({ players, impostors, lastStarter: history.lastStarter, random });

  const base = { sport, category, word, impostors, starter };
  let round: Round;
  if (mode === 'impostor') {
    const hint = pickHint(word, random);
    round = {
      ...base,
      mode,
      hint,
      decoy: null,
      cards: buildCards({ mode, players, impostors, word, hint }),
    };
  } else {
    const decoy = pickDecoy(word, wordsById, random);
    round = {
      ...base,
      mode,
      hint: null,
      decoy,
      cards: buildCards({ mode, players, impostors, word, decoy }),
    };
  }

  return {
    round,
    nextHistory: {
      usedWordIds: { ...history.usedWordIds, [key]: usedIds },
      lastStarter: starter,
    },
  };
}
