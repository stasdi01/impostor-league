import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import HowToPlayScreen from '../../app/how-to-play';
import HomeScreen from '../../app/index';

function renderFromHome() {
  return renderRouter({ index: HomeScreen, 'how-to-play': HowToPlayScreen });
}

describe('How to play', () => {
  it('lists the four steps in order', async () => {
    const user = userEvent.setup();
    await renderFromHome();
    await user.press(screen.getByRole('button', { name: 'How to play' }));

    // The numbered circles are hidden from screen readers; each step says its own number.
    expect(screen.getByLabelText(/^Step 1: Pass the phone around\./)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Step 2: The app picks who starts\./)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Step 3: Talk it out and vote out loud/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Step 4: Tap reveal to see who it really was.')).toBeOnTheScreen();
  });

  it('explains both modes', async () => {
    const user = userEvent.setup();
    await renderFromHome();
    await user.press(screen.getByRole('button', { name: 'How to play' }));

    expect(screen.getByRole('heading', { name: 'Two modes' })).toBeOnTheScreen();
    expect(screen.getByText('Impostor')).toBeOnTheScreen();
    expect(screen.getByText(/They get no word, only a small hint\./)).toBeOnTheScreen();
    expect(screen.getByText('Different player')).toBeOnTheScreen();
    expect(screen.getByText(/does not know they are the impostor\./)).toBeOnTheScreen();
  });

  it('goes back on "Got it"', async () => {
    const user = userEvent.setup();
    const router = await renderFromHome();
    await user.press(screen.getByRole('button', { name: 'How to play' }));

    await user.press(screen.getByRole('button', { name: 'Got it' }));

    expect(router.getPathname()).toBe('/');
  });
});
