import { act, userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Alert, BackHandler } from 'react-native';

import GameLayout from '../../app/game/_layout';
import ResultScreen from '../../app/game/result';
import StarterScreen from '../../app/game/starter';
import SetupScreen from '../../app/setup';
import { createSeededRandom } from '@/game';
import { emptyHistory, useHistoryStore } from '@/store/historyStore';
import { useRoundStore } from '@/store/roundStore';
import { defaultSetup, useSetupStore } from '@/store/setupStore';
import { motion } from '@/theme';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));

const players = ['Marko', 'Ana', 'Jovan', 'Luka'];

function startRound() {
  useSetupStore.setState({ ...defaultSetup, players });
  useHistoryStore.setState(emptyHistory);
  useRoundStore.getState().startRound(createSeededRandom(3));
  return useRoundStore.getState().round!.starter;
}

function renderStarter() {
  return renderRouter(
    {
      setup: SetupScreen,
      'game/_layout': GameLayout,
      'game/starter': StarterScreen,
      'game/result': ResultScreen,
    },
    { initialUrl: '/game/starter' },
  );
}

async function finishSpin() {
  await act(async () => {
    jest.advanceTimersByTime(motion.whoStartsSpin);
  });
}

beforeEach(() => {
  useRoundStore.getState().endRound();
});

describe('Who starts', () => {
  it('spins, then stops on the starter and shows "Reveal impostor"', async () => {
    const starter = startRound();
    await renderStarter();

    expect(screen.getByText('Everyone has seen their card')).toBeOnTheScreen();
    expect(screen.getByRole('heading', { name: 'Who starts' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Picking who starts')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Reveal impostor' })).not.toBeOnTheScreen();

    await finishSpin();

    expect(screen.getByLabelText(`${starter} starts`)).toHaveTextContent(starter);
    expect(screen.getByRole('button', { name: 'Reveal impostor' })).toBeOnTheScreen();
    expect(screen.getByText(/One clue each, then vote out loud\./)).toBeOnTheScreen();
  });

  it('never lands on an impostor', async () => {
    const starter = startRound();
    await renderStarter();
    await finishSpin();

    expect(useRoundStore.getState().round!.impostors).not.toContain(starter);
    expect(screen.getByLabelText(`${starter} starts`)).toBeOnTheScreen();
  });

  it('remembers that the starter was shown', async () => {
    startRound();
    await renderStarter();
    expect(useRoundStore.getState().starterShown).toBe(false);

    await finishSpin();

    expect(useRoundStore.getState().starterShown).toBe(true);
  });

  it('never spins again once the starter was shown: the same name shows at once', async () => {
    const starter = startRound();
    useRoundStore.getState().markStarterShown();

    await renderStarter();

    expect(screen.getByLabelText(`${starter} starts`)).toHaveTextContent(starter);
    expect(screen.getByRole('button', { name: 'Reveal impostor' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /spin/i })).not.toBeOnTheScreen();
  });

  it('opens the result on "Reveal impostor"', async () => {
    const user = userEvent.setup();
    startRound();
    const router = await renderStarter();
    await finishSpin();

    await user.press(screen.getByRole('button', { name: 'Reveal impostor' }));

    expect(router.getPathname()).toBe('/game/result');
  });

  it('asks "Leave this round?" on the Android back button', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const addListener = jest.spyOn(BackHandler, 'addEventListener');
    startRound();
    await renderStarter();

    const onBack = addListener.mock.calls
      .filter(([event]) => event === 'hardwareBackPress')
      .at(-1)?.[1];
    let handled: boolean | null | undefined;
    await act(async () => {
      handled = onBack?.({ type: 'hardwareBackPress', timeStamp: 0 });
    });

    expect(handled).toBe(true);
    expect(Alert.alert).toHaveBeenCalledWith(
      'Leave this round?',
      expect.any(String),
      expect.any(Array),
    );
    jest.restoreAllMocks();
  });

  it('goes back to Setup when no round is running', async () => {
    const router = await renderStarter();

    expect(router.getPathname()).toBe('/setup');
  });
});
