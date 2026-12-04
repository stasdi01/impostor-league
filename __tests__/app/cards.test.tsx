import { fireEvent, userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import CardsScreen from '../../app/game/cards';
import SetupScreen from '../../app/setup';
import GameLayout from '../../app/game/_layout';
import StarterScreen from '../../app/game/starter';
import { createSeededRandom, type Mode } from '@/game';
import { emptyHistory, useHistoryStore } from '@/store/historyStore';
import { useRoundStore } from '@/store/roundStore';
import { defaultSetup, useSetupStore } from '@/store/setupStore';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));

const cardLabel = 'Press and hold to reveal your card';

function startRound(mode: Mode = 'impostor') {
  useSetupStore.setState({ ...defaultSetup, players: ['Marko', 'Ana', 'Jovan'], mode });
  useHistoryStore.setState(emptyHistory);
  useRoundStore.getState().startRound(createSeededRandom(7));
}

function renderCards() {
  return renderRouter(
    {
      setup: SetupScreen,
      'game/_layout': GameLayout,
      'game/cards': CardsScreen,
      'game/starter': StarterScreen,
    },
    { initialUrl: '/game/cards' },
  );
}

async function revealAndHide() {
  const card = screen.getByRole('button', { name: cardLabel });
  await fireEvent(card, 'pressIn');
  await fireEvent(card, 'pressOut');
}

beforeEach(() => {
  useRoundStore.getState().endRound();
});

describe('card screen', () => {
  it("shows the mode, the player's place and whose turn it is", async () => {
    startRound();
    await renderCards();

    expect(screen.getByText('Impostor mode · player 1 of 3')).toBeOnTheScreen();
    expect(screen.getByRole('heading', { name: "Marko's turn" })).toBeOnTheScreen();
    expect(screen.getByText('Let go to hide it again')).toBeOnTheScreen();
  });

  it("shows the player's own card while held", async () => {
    startRound();
    await renderCards();
    const card = useRoundStore.getState().round!.cards[0]!;

    await fireEvent(screen.getByRole('button', { name: cardLabel }), 'pressIn');

    const shown = card.type === 'impostor' ? card.hint : card.word;
    expect(screen.getByText(shown)).toBeOnTheScreen();
  });

  it('shows "Done, pass the phone" only after the card was revealed', async () => {
    startRound();
    await renderCards();
    expect(screen.queryByRole('button', { name: 'Done, pass the phone' })).not.toBeOnTheScreen();

    await revealAndHide();

    expect(screen.getByRole('button', { name: 'Done, pass the phone' })).toBeOnTheScreen();
  });

  it('passes the phone in seating order, hiding Done again for each player', async () => {
    const user = userEvent.setup();
    startRound();
    await renderCards();

    await revealAndHide();
    await user.press(screen.getByRole('button', { name: 'Done, pass the phone' }));

    expect(screen.getByRole('heading', { name: "Ana's turn" })).toBeOnTheScreen();
    expect(screen.getByText('Impostor mode · player 2 of 3')).toBeOnTheScreen();
    expect(screen.getByText('Hold to reveal')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Done, pass the phone' })).not.toBeOnTheScreen();
  });

  it('opens Who starts after the last card', async () => {
    const user = userEvent.setup();
    startRound();
    const router = await renderCards();

    for (let i = 0; i < 3; i += 1) {
      await revealAndHide();
      await user.press(screen.getByRole('button', { name: 'Done, pass the phone' }));
    }

    expect(router.getPathname()).toBe('/game/starter');
    expect(screen.getByRole('heading', { name: 'Who starts' })).toBeOnTheScreen();
  });

  it('says every card looks the same in Different player mode', async () => {
    startRound('different-player');
    await renderCards();

    expect(screen.getByText('Different player · player 1 of 3')).toBeOnTheScreen();
    expect(screen.getByText('Every card looks the same in this mode')).toBeOnTheScreen();
  });

  it('goes back to Setup when no round is running', async () => {
    const router = await renderCards();

    expect(router.getPathname()).toBe('/setup');
  });
});
