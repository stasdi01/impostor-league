import { InvalidSetupError, createSeededRandom } from '@/game';
import { mmkvStorage } from '@/lib/storage';

import { emptyHistory, useHistoryStore } from './historyStore';
import { useRoundStore } from './roundStore';
import { defaultSetup, useSetupStore } from './setupStore';

const store = () => useRoundStore.getState();
const players = ['Marko', 'Ana', 'Jovan', 'Luka'];

beforeEach(() => {
  useSetupStore.setState({ ...defaultSetup, players });
  useHistoryStore.setState(emptyHistory);
  store().endRound();
});

describe('roundStore', () => {
  it('has no round before one starts', () => {
    expect(store()).toMatchObject({
      round: null,
      cardIndex: 0,
      revealedOnce: false,
      starterShown: false,
    });
  });

  it('starts a round from the saved setup, at the first card', () => {
    useSetupStore.getState().setMode('different-player');

    store().startRound(createSeededRandom(1));

    const { round, cardIndex, revealedOnce } = store();
    expect(round?.mode).toBe('different-player');
    expect(round?.cards.map((card) => card.player)).toEqual(players);
    expect(cardIndex).toBe(0);
    expect(revealedOnce).toBe(false);
  });

  it('saves the next history: the used word and the starter', () => {
    store().startRound(createSeededRandom(1));

    const { round } = store();
    const history = useHistoryStore.getState();
    expect(history.usedWordIds['football/players']).toEqual([round?.word.id]);
    expect(history.lastStarter).toBe(round?.starter);
  });

  it('does not repeat the word in the next round', () => {
    store().startRound(createSeededRandom(1));
    const firstWord = store().round?.word.id;

    store().startRound(createSeededRandom(1));

    expect(store().round?.word.id).not.toBe(firstWord);
  });

  it('starts each new round at the first card with nothing revealed', () => {
    store().startRound(createSeededRandom(1));
    store().markRevealed();
    store().nextCard();
    store().markStarterShown();

    store().startRound(createSeededRandom(2));

    expect(store()).toMatchObject({ cardIndex: 0, revealedOnce: false, starterShown: false });
  });

  it('remembers that the starter was shown, until the round ends', () => {
    store().startRound(createSeededRandom(1));

    store().markStarterShown();
    expect(store().starterShown).toBe(true);

    store().endRound();
    expect(store().starterShown).toBe(false);
  });

  it('throws for a setup that cannot be played', () => {
    useSetupStore.setState({ players: ['Marko', 'Ana'] });

    expect(() => store().startRound(createSeededRandom(1))).toThrow(InvalidSetupError);
    expect(store().round).toBeNull();
  });

  it('remembers that the current card was revealed', () => {
    store().startRound(createSeededRandom(1));

    store().markRevealed();

    expect(store().revealedOnce).toBe(true);
  });

  it('moves through every card in seating order, then reports the last one is done', () => {
    store().startRound(createSeededRandom(1));

    for (let index = 1; index < players.length; index += 1) {
      store().markRevealed();
      expect(store().nextCard()).toBe(true);
      expect(store()).toMatchObject({ cardIndex: index, revealedOnce: false });
    }

    expect(store().nextCard()).toBe(false);
    expect(store().cardIndex).toBe(players.length - 1);
  });

  it('has no next card when no round is running', () => {
    expect(store().nextCard()).toBe(false);
  });

  it('clears the round when it ends', () => {
    store().startRound(createSeededRandom(1));

    store().endRound();

    expect(store()).toMatchObject({
      round: null,
      cardIndex: 0,
      revealedOnce: false,
      starterShown: false,
    });
  });

  it('is never saved on the phone', () => {
    store().startRound(createSeededRandom(1));

    expect(mmkvStorage.getItem('round')).toBeNull();
  });
});
