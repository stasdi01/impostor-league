import { act } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import GameLayout from '../../app/game/_layout';
import ResultScreen from '../../app/game/result';
import SetupScreen from '../../app/setup';
import { initials } from '@/components/initials';
import { createSeededRandom, type Mode } from '@/game';
import { emptyHistory, useHistoryStore } from '@/store/historyStore';
import { useRoundStore } from '@/store/roundStore';
import { defaultSetup, useSetupStore } from '@/store/setupStore';
import { motion } from '@/theme';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));

const players = ['Marko', 'Ana Marija', 'Jovan', 'Luka', 'Mia'];

function startRound(impostorCount = 1, mode: Mode = 'impostor') {
  useSetupStore.setState({ ...defaultSetup, players, impostorCount, mode });
  useHistoryStore.setState(emptyHistory);
  useRoundStore.getState().startRound(createSeededRandom(5));
  return useRoundStore.getState().round!;
}

function renderResult() {
  return renderRouter(
    { setup: SetupScreen, 'game/_layout': GameLayout, 'game/result': ResultScreen },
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
