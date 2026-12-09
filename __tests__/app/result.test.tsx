import { act, userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';
import * as Reanimated from 'react-native-reanimated';

import GameLayout from '../../app/game/_layout';
import CardsScreen from '../../app/game/cards';
import ResultScreen from '../../app/game/result';
import SetupScreen from '../../app/setup';
import { initials } from '@/components/initials';
import { createSeededRandom, type Mode } from '@/game';
import { emptyHistory, useHistoryStore } from '@/store/historyStore';
import { useRoundStore } from '@/store/roundStore';
import { defaultSetup, useSetupStore } from '@/store/setupStore';
import { haptics } from '@/lib/haptics';
import { motion } from '@/theme';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));
jest.mock('@/lib/haptics', () => ({
  haptics: { impostorRevealed: jest.fn(), primaryButton: jest.fn() },
}));

const players = ['Marko', 'Ana Marija', 'Jovan', 'Luka', 'Mia'];

function startRound(impostorCount = 1, mode: Mode = 'impostor') {
  useSetupStore.setState({ ...defaultSetup, players, impostorCount, mode });
  useHistoryStore.setState(emptyHistory);
  useRoundStore.getState().startRound(createSeededRandom(5));
  return useRoundStore.getState().round!;
}

function renderResult() {
  return renderRouter(
    {
      setup: SetupScreen,
      'game/_layout': GameLayout,
      'game/cards': CardsScreen,
      'game/result': ResultScreen,
    },
    { initialUrl: '/game/result' },
  );
}

async function endPause() {
  await act(async () => {
    jest.advanceTimersByTime(motion.resultPause);
  });
}

beforeEach(() => {
  useRoundStore.getState().endRound();
});

describe('Result, Impostor mode', () => {
  it('pauses on "The impostor was…" before showing anything else', async () => {
    const round = startRound();
    await renderResult();

    expect(screen.getByRole('heading', { name: 'The impostor was…' })).toBeOnTheScreen();
    expect(screen.queryByText(round.impostors[0]!)).not.toBeOnTheScreen();
    expect(screen.queryByText('The word was')).not.toBeOnTheScreen();
  });

  it('gives a heavy haptic when the impostor is revealed, not before', async () => {
    jest.mocked(haptics.impostorRevealed).mockClear();
    startRound();
    await renderResult();
    expect(haptics.impostorRevealed).not.toHaveBeenCalled();

    await endPause();

    expect(haptics.impostorRevealed).toHaveBeenCalledTimes(1);
  });

  it('plays the celebration with the reveal, not during the pause', async () => {
    startRound();
    await renderResult();
    expect(screen.queryByTestId('celebration', { includeHiddenElements: true })).toBeNull();

    await endPause();

    expect(screen.getByTestId('celebration', { includeHiddenElements: true })).toBeTruthy();
  });

  it('plays no celebration with Reduce motion', async () => {
    const reduced = jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true);
    startRound();
    await renderResult();

    await endPause();

    expect(screen.queryByTestId('celebration', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByText('The word was')).toBeOnTheScreen();
    reduced.mockRestore();
  });

  it('then shows the impostor with initials, and the word', async () => {
    const round = startRound();
    await renderResult();

    await endPause();

    const impostor = round.impostors[0]!;
    expect(screen.getByRole('heading', { name: 'The impostor was' })).toBeOnTheScreen();
    expect(screen.getByText(impostor)).toBeOnTheScreen();
    // The avatar is hidden from screen readers, which read the name next to it.
    expect(screen.getByText(initials(impostor), { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('The word was')).toBeOnTheScreen();
    expect(screen.getByText(round.word.name)).toBeOnTheScreen();
  });

  it('lists every impostor when there are several, and no crewmates', async () => {
    const round = startRound(2);
    await renderResult();

    await endPause();

    expect(screen.getByRole('heading', { name: 'The impostors were' })).toBeOnTheScreen();
    round.impostors.forEach((name) => expect(screen.getByText(name)).toBeOnTheScreen());
    players
      .filter((name) => !round.impostors.includes(name))
      .forEach((name) => expect(screen.queryByText(name)).not.toBeOnTheScreen());
  });

  it('shows no "Everyone had" boxes', async () => {
    startRound();
    await renderResult();

    await endPause();

    expect(screen.queryByText('Everyone had')).not.toBeOnTheScreen();
  });

  it('goes back to Setup when no round is running', async () => {
    const router = await renderResult();

    expect(router.getPathname()).toBe('/setup');
  });
});

describe('Result, Different player mode', () => {
  it('shows the impostor and both words side by side', async () => {
    const round = startRound(1, 'different-player');
    await renderResult();

    await endPause();

    const impostor = round.impostors[0]!;
    expect(screen.getByText(impostor)).toBeOnTheScreen();
    expect(screen.getByText('Everyone had')).toBeOnTheScreen();
    expect(screen.getByText(round.word.name)).toBeOnTheScreen();
    expect(screen.getByText(`${impostor} had`)).toBeOnTheScreen();
    expect(screen.getByText(round.decoy!.name)).toBeOnTheScreen();
    expect(screen.queryByText('The word was')).not.toBeOnTheScreen();
  });

  it('names every impostor in the second box when there are several', async () => {
    const round = startRound(2, 'different-player');
    await renderResult();

    await endPause();

    const [first, second] = round.impostors;
    expect(screen.getByRole('heading', { name: 'The impostors were' })).toBeOnTheScreen();
    expect(screen.getByText(first!)).toBeOnTheScreen();
    expect(screen.getByText(second!)).toBeOnTheScreen();
    expect(screen.getByText(`${first} and ${second} had`)).toBeOnTheScreen();
  });
});

describe('after the result', () => {
  async function flushNavigation() {
    await act(async () => {
      jest.runOnlyPendingTimers();
    });
  }

  it('Play again starts a new round with the same setup, at the first card', async () => {
    const user = userEvent.setup();
    const first = startRound(1, 'different-player');
    const router = await renderResult();
    await endPause();

    await user.press(screen.getByRole('button', { name: 'Play again' }));
    await flushNavigation();

    const next = useRoundStore.getState().round!;
    expect(router.getPathname()).toBe('/game/cards');
    expect(next).not.toBe(first);
    expect(next.word.id).not.toBe(first.word.id);
    expect(next.mode).toBe('different-player');
    expect(next.cards.map((card) => card.player)).toEqual(players);
    expect(useRoundStore.getState().cardIndex).toBe(0);
    expect(screen.getByRole('heading', { name: "Marko's turn" })).toBeOnTheScreen();
  });

  it('Change setup ends the round and opens Setup with everything filled in', async () => {
    const user = userEvent.setup();
    startRound(2, 'different-player');
    const router = await renderResult();
    await endPause();

    await user.press(screen.getByRole('button', { name: 'Change setup' }));
    await flushNavigation();

    expect(router.getPathname()).toBe('/setup');
    expect(useRoundStore.getState().round).toBeNull();
    expect(useSetupStore.getState()).toMatchObject({
      players,
      mode: 'different-player',
      impostorCount: 2,
    });
  });

  it('the Android back button does the same as Change setup', async () => {
    const addListener = jest.spyOn(BackHandler, 'addEventListener');
    startRound();
    const router = await renderResult();

    const onBack = addListener.mock.calls
      .filter(([event]) => event === 'hardwareBackPress')
      .at(-1)?.[1];
    let handled: boolean | null | undefined;
    await act(async () => {
      handled = onBack?.({ type: 'hardwareBackPress', timeStamp: 0 });
    });
    await flushNavigation();

    expect(handled).toBe(true);
    expect(router.getPathname()).toBe('/setup');
    expect(useRoundStore.getState().round).toBeNull();
    addListener.mockRestore();
  });
});
