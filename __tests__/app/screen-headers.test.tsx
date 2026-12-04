import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import HomeScreen from '../../app/index';
import HowToPlayScreen from '../../app/how-to-play';
import SettingsScreen from '../../app/settings';
import SetupScreen from '../../app/setup';

function renderApp() {
  return renderRouter({
    index: HomeScreen,
    setup: SetupScreen,
    'how-to-play': HowToPlayScreen,
    settings: SettingsScreen,
  });
}

describe('screens opened from Home', () => {
  it.each([
    ['New game', 'Game setup', 'Back'],
    ['How to play', 'How to play', 'Close'],
    ['Settings', 'Settings', 'Back'],
  ])('%s shows "%s" and %s returns to Home', async (button, heading, leave) => {
    const user = userEvent.setup();
    const router = await renderApp();

    await user.press(screen.getByRole('button', { name: button }));
    expect(screen.getByRole('heading', { name: heading })).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: leave }));
    expect(router.getPathname()).toBe('/');
  });
});
