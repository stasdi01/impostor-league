import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import HomeScreen from '../../app/index';
import HowToPlayScreen from '../../app/how-to-play';
import SettingsScreen from '../../app/settings';
import SetupScreen from '../../app/setup';
import { defaultSetup, useSetupStore } from '@/store/setupStore';

function renderHome() {
  return renderRouter({
    index: HomeScreen,
    setup: SetupScreen,
    'how-to-play': HowToPlayScreen,
    settings: SettingsScreen,
  });
}

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
});

describe('Home screen', () => {
  it('shows the app name and subtitle', async () => {
    await renderHome();

    expect(screen.getByText(/Impostor\s+League/)).toBeOnTheScreen();
    expect(screen.getByText('Find the fake fan')).toBeOnTheScreen();
  });

  it('has the home-screen test ID the Maestro flows look for', async () => {
    await renderHome();

    expect(screen.getByTestId('home-screen')).toBeOnTheScreen();
  });

  it('opens Setup from New game', async () => {
    const user = userEvent.setup();
    const router = await renderHome();

    await user.press(screen.getByRole('button', { name: 'New game' }));

    expect(router.getPathname()).toBe('/setup');
    expect(screen.getByRole('heading', { name: 'Game setup' })).toBeOnTheScreen();
  });

  it('opens How to play', async () => {
    const user = userEvent.setup();
    const router = await renderHome();

    await user.press(screen.getByRole('button', { name: 'How to play' }));

    expect(router.getPathname()).toBe('/how-to-play');
  });

  it('opens Settings from the settings icon', async () => {
    const user = userEvent.setup();
    const router = await renderHome();

    await user.press(screen.getByRole('button', { name: 'Settings' }));

    expect(router.getPathname()).toBe('/settings');
  });

  it('hides the group line when there is no saved group', async () => {
    await renderHome();

    expect(screen.queryByText(/Your group/)).not.toBeOnTheScreen();
  });

  it('shows the size of the saved group', async () => {
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan'] });

    await renderHome();

    expect(screen.getByText('Your group · 6 players')).toBeOnTheScreen();
  });

  it('says "player" for a group of one', async () => {
    useSetupStore.setState({ players: ['Marko'] });

    await renderHome();

    expect(screen.getByText('Your group · 1 player')).toBeOnTheScreen();
  });
});
