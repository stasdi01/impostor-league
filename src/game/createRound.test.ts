import { createRound } from './createRound';
import { InvalidSetupError, WordBankError } from './errors';
import { maxImpostors } from './limits';
import { createSeededRandom } from './random';
import { testWords } from './testing/words';
import type { History, Mode, Random, Setup, WordEntry } from './types';

const players = ['Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan'];
const emptyHistory: History = { usedWordIds: {}, lastStarter: null };
const modes: Mode[] = ['impostor', 'different-player'];

function setup(overrides: Partial<Setup> = {}): Setup {
  return {
    players,
    sport: 'football',
    category: 'players',
    mode: 'impostor',
    impostorCount: 1,
    ...overrides,
  };
}

function round(overrides: Partial<Setup> = {}, random: Random = createSeededRandom(1)) {
  return createRound({ setup: setup(overrides), history: emptyHistory, words: testWords, random });
}

function caught(fn: () => void): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

const names = (count: number) => Array.from({ length: count }, (_, i) => `Player ${i + 1}`);

describe('createRound impostors', () => {
  it('picks the requested number of impostors for every player count and mode', () => {
    for (const mode of modes) {
      for (let count = 3; count <= 15; count += 1) {
        for (
          let impostorCount = 1;
          impostorCount <= maxImpostors(mode, count);
          impostorCount += 1
        ) {
          const { round: result } = round({ mode, players: names(count), impostorCount });

          expect(result.impostors).toHaveLength(impostorCount);
          expect(new Set(result.impostors).size).toBe(impostorCount);
        }
      }
    }
  });

  it('lists impostors in seating order', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const { round: result } = round({ impostorCount: 3 }, createSeededRandom(seed));
      const positions = result.impostors.map((name) => players.indexOf(name));

      expect(positions).toEqual([...positions].sort((a, b) => a - b));
    }
  });

  it('makes every player the impostor about equally often', () => {
    const runs = 30_000;
    const counts = new Map<string, number>();
    const random = createSeededRandom(2026);

    for (let run = 0; run < runs; run += 1) {
      const { round: result } = round({}, random);
      for (const name of result.impostors) {
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
    }

    const expected = runs / players.length;
    expect([...counts.keys()].sort()).toEqual([...players].sort());
    for (const count of counts.values()) {
      expect(Math.abs(count - expected) / expected).toBeLessThan(0.05);
    }
  });
});

describe('createRound in Impostor mode', () => {
  it('gives crewmates the real word and all impostors the same hint', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const { round: result } = round({ impostorCount: 3 }, createSeededRandom(seed));

      expect(result.mode).toBe('impostor');
      expect(result.decoy).toBeNull();
      expect(result.word.hints).toContain(result.hint);
      for (const card of result.cards) {
        if (result.impostors.includes(card.player)) {
          expect(card).toEqual({ player: card.player, type: 'impostor', hint: result.hint });
        } else {
          expect(card).toEqual({ player: card.player, type: 'crewmate', word: result.word.name });
        }
      }
    }
  });
});

describe('createRound in Different player mode', () => {
  it('gives crewmates the real word and all impostors the same decoy', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const { round: result } = round(
        { mode: 'different-player', impostorCount: 2, category: 'mix' },
        createSeededRandom(seed),
      );
      const decoy = result.decoy as WordEntry;

      expect(result.hint).toBeNull();
      for (const card of result.cards) {
        const expected = result.impostors.includes(card.player) ? decoy.name : result.word.name;
        expect(card).toEqual({ player: card.player, type: 'word', word: expected });
      }
    }
  });

  it('always uses a decoy of the same sport and category that is not the real word', () => {
    for (let seed = 0; seed < 200; seed += 1) {
      const { round: result } = round(
        { mode: 'different-player', sport: 'basketball', category: 'mix' },
        createSeededRandom(seed),
      );
      const decoy = result.decoy as WordEntry;

      expect(decoy.id).not.toBe(result.word.id);
      expect(decoy.sport).toBe(result.word.sport);
      expect(decoy.category).toBe(result.word.category);
    }
  });
});

describe('createRound cards', () => {
  it.each(modes)('keeps the player list order in %s mode', (mode) => {
    for (let seed = 0; seed < 50; seed += 1) {
      const { round: result } = round({ mode }, createSeededRandom(seed));

      expect(result.cards.map((card) => card.player)).toEqual(players);
    }
  });
});

describe('createRound starter', () => {
  it('never lets an impostor start', () => {
    for (const mode of modes) {
      for (let seed = 0; seed < 300; seed += 1) {
        const { round: result } = round({ mode, impostorCount: 2 }, createSeededRandom(seed));

        expect(result.impostors).not.toContain(result.starter);
      }
    }
  });

  it('never repeats the last starter across many rounds', () => {
    const random = createSeededRandom(4);
    let history = emptyHistory;

    for (let i = 0; i < 200; i += 1) {
      const result = createRound({
        setup: setup({ players: names(4), impostorCount: 2 }),
        history,
        words: testWords,
        random,
      });

      expect(result.round.starter).not.toBe(history.lastStarter);
      history = result.nextHistory;
    }
  });
});

describe('createRound words and history', () => {
  it('does not repeat a word until the pool is used up, then starts over', () => {
    const random = createSeededRandom(12);
    let history = emptyHistory;
    const picked: string[] = [];
    const poolSize = 5;

    for (let i = 0; i < poolSize * 2; i += 1) {
      const result = createRound({
        setup: setup({ category: 'mix' }),
        history,
        words: testWords,
        random,
      });
      picked.push(result.round.word.id);
      history = result.nextHistory;
    }

    expect(new Set(picked.slice(0, poolSize)).size).toBe(poolSize);
    expect(new Set(picked.slice(poolSize)).size).toBe(poolSize);
  });

  it('Mix uses both players and clubs of the selected sport only', () => {
    const random = createSeededRandom(30);
    let history = emptyHistory;
    const seen = new Set<string>();

    for (let i = 0; i < 20; i += 1) {
      const result = createRound({
        setup: setup({ sport: 'basketball', category: 'mix' }),
        history,
        words: testWords,
        random,
      });
      expect(result.round.word.sport).toBe('basketball');
      seen.add(result.round.word.category);
      history = result.nextHistory;
    }

    expect([...seen].sort()).toEqual(['club', 'player']);
  });

  it('saves the word and starter in the next history and keeps other pools', () => {
    const history: History = {
      usedWordIds: { 'basketball/clubs': ['bb-c-lakers'] },
      lastStarter: null,
    };

    const { round: result, nextHistory } = createRound({
      setup: setup(),
      history,
      words: testWords,
      random: createSeededRandom(3),
    });

    expect(nextHistory).toEqual({
      usedWordIds: {
        'basketball/clubs': ['bb-c-lakers'],
        'football/players': [result.word.id],
      },
      lastStarter: result.starter,
    });
  });

  it('does not change the history it was given', () => {
    const history: History = {
      usedWordIds: { 'football/players': ['fb-p-kroos'] },
      lastStarter: 'Ana',
    };
    const copy = structuredClone(history);

    createRound({ setup: setup(), history, words: testWords, random: createSeededRandom(1) });

    expect(history).toEqual(copy);
  });

  it('gives the same round for the same seed', () => {
    expect(round({}, createSeededRandom(77))).toEqual(round({}, createSeededRandom(77)));
  });
});

describe('createRound errors', () => {
  it('throws InvalidSetupError with the exact code for an invalid setup', () => {
    const tooFew = caught(() => round({ players: names(2) }));
    const tooMany = caught(() => round({ impostorCount: 4 }));

    expect(tooFew).toBeInstanceOf(InvalidSetupError);
    expect((tooFew as InvalidSetupError).code).toBe('TOO_FEW_PLAYERS');
    expect((tooMany as InvalidSetupError).code).toBe('TOO_MANY_IMPOSTORS');
  });

  it('throws WordBankError NO_WORDS_WITH_HINTS when no word in the pool has a hint', () => {
    const words = testWords.map((word) => ({ ...word, hints: [] }));
    const error = caught(() =>
      createRound({ setup: setup(), history: emptyHistory, words, random: createSeededRandom(1) }),
    );

    expect(error).toBeInstanceOf(WordBankError);
    expect((error as WordBankError).code).toBe('NO_WORDS_WITH_HINTS');
  });

  it('throws WordBankError NO_WORDS_WITH_DECOYS when no word in the pool has a valid decoy', () => {
    const words = testWords.map((word) => ({ ...word, decoys: [] }));
    const error = caught(() =>
      createRound({
        setup: setup({ mode: 'different-player' }),
        history: emptyHistory,
        words,
        random: createSeededRandom(1),
      }),
    );

    expect(error).toBeInstanceOf(WordBankError);
    expect((error as WordBankError).code).toBe('NO_WORDS_WITH_DECOYS');
  });

  it('only picks words that have a valid decoy in Different player mode', () => {
    const words: WordEntry[] = testWords.map((word) =>
      word.id === 'fb-p-modric' ? word : { ...word, decoys: [] },
    );

    for (let seed = 0; seed < 50; seed += 1) {
      const { round: result } = createRound({
        setup: setup({ mode: 'different-player' }),
        history: emptyHistory,
        words,
        random: createSeededRandom(seed),
      });
      expect(result.word.id).toBe('fb-p-modric');
    }
  });

  it('throws WordBankError EMPTY_POOL when the sport and category have no words', () => {
    const error = caught(() =>
      createRound({ setup: setup(), history: emptyHistory, words: [], random: () => 0 }),
    );

    expect((error as WordBankError).code).toBe('EMPTY_POOL');
  });

  it('returns no error when the round can be created', () => {
    expect(caught(() => round())).toBeUndefined();
  });
});
