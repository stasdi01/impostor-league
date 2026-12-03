import { buildCards } from './buildCards';
import { indexWords } from './hintsAndDecoys';
import { testWords } from './testing/words';
import type { WordEntry } from './types';

const wordsById = indexWords(testWords);
const word = wordsById.get('fb-p-modric') as WordEntry;
const decoy = wordsById.get('fb-p-rakitic') as WordEntry;
const players = ['Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan'];

describe('buildCards in Impostor mode', () => {
  const cards = buildCards({
    mode: 'impostor',
    players,
    impostors: ['Jovan', 'Mia'],
    word,
    hint: 'Croatia',
  });

  it('gives crewmates the real word', () => {
    expect(cards.filter((card) => card.type === 'crewmate')).toEqual([
      { player: 'Marko', type: 'crewmate', word: 'Luka Modrić' },
      { player: 'Ana', type: 'crewmate', word: 'Luka Modrić' },
      { player: 'Luka', type: 'crewmate', word: 'Luka Modrić' },
      { player: 'Stefan', type: 'crewmate', word: 'Luka Modrić' },
    ]);
  });

  it('gives every impostor the same hint and no word', () => {
    expect(cards.filter((card) => card.type === 'impostor')).toEqual([
      { player: 'Jovan', type: 'impostor', hint: 'Croatia' },
      { player: 'Mia', type: 'impostor', hint: 'Croatia' },
    ]);
  });
});

describe('buildCards in Different player mode', () => {
  const cards = buildCards({
    mode: 'different-player',
    players,
    impostors: ['Ana', 'Stefan'],
    word,
    decoy,
  });

  it('gives every card the same shape, with no role', () => {
    expect(cards.every((card) => card.type === 'word')).toBe(true);
  });

  it('gives crewmates the real word and every impostor the same decoy', () => {
    expect(cards).toEqual([
      { player: 'Marko', type: 'word', word: 'Luka Modrić' },
      { player: 'Ana', type: 'word', word: 'Ivan Rakitić' },
      { player: 'Jovan', type: 'word', word: 'Luka Modrić' },
      { player: 'Luka', type: 'word', word: 'Luka Modrić' },
      { player: 'Mia', type: 'word', word: 'Luka Modrić' },
      { player: 'Stefan', type: 'word', word: 'Ivan Rakitić' },
    ]);
  });
});

describe('buildCards order', () => {
  it.each(['impostor', 'different-player'] as const)(
    'keeps the player list order in %s mode, whoever the impostors are',
    (mode) => {
      for (const impostor of players) {
        const cards =
          mode === 'impostor'
            ? buildCards({ mode, players, impostors: [impostor], word, hint: 'Croatia' })
            : buildCards({ mode, players, impostors: [impostor], word, decoy });

        expect(cards.map((card) => card.player)).toEqual(players);
      }
    },
  );

  it('keeps the original spelling of each name', () => {
    const cards = buildCards({
      mode: 'impostor',
      players: ['Đorđe', 'Ana', 'Jovan'],
      impostors: [' đorđe '],
      word,
      hint: 'Croatia',
    });

    expect(cards[0]).toEqual({ player: 'Đorđe', type: 'impostor', hint: 'Croatia' });
  });
});
