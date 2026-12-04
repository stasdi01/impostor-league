import { userEvent } from '@testing-library/react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { renderRouter, screen } from 'expo-router/testing-library';

import CardsScreen from '../../app/game/cards';
import GameLayout from '../../app/game/_layout';
import SetupScreen from '../../app/setup';
import { emptyHistory, useHistoryStore } from '@/store/historyStore';
import { useRoundStore } from '@/store/roundStore';
import { defaultSetup, useSetupStore } from '@/store/setupStore';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));

function renderSetup() {
  return renderRouter(
    { setup: SetupScreen, 'game/_layout': GameLayout, 'game/cards': CardsScreen },
    { initialUrl: '/setup' },
  );
}

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
  useHistoryStore.setState(emptyHistory);
  useRoundStore.getState().endRound();
  jest.mocked(useKeepAwake).mockClear();
});

describe('Start game', () => {
  it('asks for at least 3 players and cannot be pressed with fewer', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: ['Marko', 'Ana'] });
    const router = await renderSetup();

    expect(screen.getByText('Add at least 3 players')).toBeOnTheScreen();
    const start = screen.getByRole('button', { name: 'Start game' });
    expect(start).toBeDisabled();

    await user.press(start);
    expect(router.getPathname()).toBe('/setup');
    expect(useRoundStore.getState().round).toBeNull();
  });

  it("starts a round with the setup and opens the first player's card", async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan'], sport: 'basketball' });
    const router = await renderSetup();

    expect(screen.queryByText('Add at least 3 players')).not.toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Start game' }));

    expect(router.getPathname()).toBe('/game/cards');
    expect(screen.getByRole('heading', { name: "Marko's turn" })).toBeOnTheScreen();
    const { round } = useRoundStore.getState();
    expect(round?.sport).toBe('basketball');
    expect(round?.cards.map((card) => card.player)).toEqual(['Marko', 'Ana', 'Jovan']);
  });

  it('keeps the screen awake during the round', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan'] });
    await renderSetup();
    expect(useKeepAwake).not.toHaveBeenCalled();

    await user.press(screen.getByRole('button', { name: 'Start game' }));

    expect(useKeepAwake).toHaveBeenCalled();
  });
});
