import { act, fireEvent, userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';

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

  describe('leaving the round', () => {
    const dialogTitle = { name: 'Leave this round?' };

    async function flushNavigation() {
      await act(async () => {
        jest.runOnlyPendingTimers();
      });
    }

    it('asks "Leave this round?" from the close button', async () => {
      const user = userEvent.setup();
      startRound();
      await renderCards();
      expect(screen.queryByRole('heading', dialogTitle)).not.toBeOnTheScreen();

      await user.press(screen.getByRole('button', { name: 'Leave this round' }));

      expect(screen.getByRole('heading', dialogTitle)).toBeOnTheScreen();
      expect(
        screen.getByText('You go back to setup. Your players and settings stay.'),
      ).toBeOnTheScreen();
    });

    it('stays on the card when the player picks Stay', async () => {
      const user = userEvent.setup();
      startRound();
      const router = await renderCards();

      await user.press(screen.getByRole('button', { name: 'Leave this round' }));
      await user.press(screen.getByRole('button', { name: 'Stay' }));

      expect(screen.queryByRole('heading', dialogTitle)).not.toBeOnTheScreen();
      expect(router.getPathname()).toBe('/game/cards');
      expect(useRoundStore.getState().round).not.toBeNull();
    });

    it('stays when the player taps outside the dialog', async () => {
      const user = userEvent.setup();
      startRound();
      await renderCards();

      await user.press(screen.getByRole('button', { name: 'Leave this round' }));
      await user.press(screen.getByLabelText('Stay in this round'));

      expect(screen.queryByRole('heading', dialogTitle)).not.toBeOnTheScreen();
      expect(useRoundStore.getState().round).not.toBeNull();
    });

    it('ends the round and goes back to Setup, keeping the setup, on Leave', async () => {
      const user = userEvent.setup();
      startRound('different-player');
      const router = await renderCards();

      await user.press(screen.getByRole('button', { name: 'Leave this round' }));
      await user.press(screen.getByRole('button', { name: 'Leave' }));
      await flushNavigation();

      expect(router.getPathname()).toBe('/setup');
      expect(useRoundStore.getState().round).toBeNull();
      expect(useSetupStore.getState()).toMatchObject({
        players: ['Marko', 'Ana', 'Jovan'],
        mode: 'different-player',
      });
    });

    it('asks the same question on the Android back button', async () => {
      const addListener = jest.spyOn(BackHandler, 'addEventListener');
      startRound();
      await renderCards();

      // The screen's listener is the last one added (the navigator adds its own first).
      const onBack = addListener.mock.calls
        .filter(([event]) => event === 'hardwareBackPress')
        .at(-1)?.[1];
      let handled: boolean | null | undefined;
      await act(async () => {
        handled = onBack?.({ type: 'hardwareBackPress', timeStamp: 0 });
      });

      expect(handled).toBe(true);
      expect(screen.getByRole('heading', dialogTitle)).toBeOnTheScreen();
      addListener.mockRestore();
    });
  });
});
