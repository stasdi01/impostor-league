import { fireEvent, userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import HowToPlayScreen from '../../app/how-to-play';
import HomeScreen from '../../app/index';
import SettingsScreen from '../../app/settings';
import { defaultSettings, useSettingsStore } from '@/store/settingsStore';

import appJson from '../../app.json';

// The app config, as in a build: the version comes from app.json.
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { version: jest.requireActual('../../app.json').expo.version } },
}));

function renderSettings() {
  return renderRouter(
    { index: HomeScreen, settings: SettingsScreen, 'how-to-play': HowToPlayScreen },
    { initialUrl: '/settings' },
  );
}

beforeEach(() => {
  useSettingsStore.setState(defaultSettings);
});

describe('Settings', () => {
  it('shares anonymous usage data by default', async () => {
    await renderSettings();

    expect(screen.getByLabelText('Share anonymous usage data')).toHaveProp('value', true);
    expect(screen.getByText(/Player names are never sent\./)).toBeOnTheScreen();
  });

  it('saves the usage data choice when it is switched off and on', async () => {
    await renderSettings();
    const toggle = screen.getByLabelText('Share anonymous usage data');

    await fireEvent(toggle, 'valueChange', false);
    expect(useSettingsStore.getState().analyticsEnabled).toBe(false);
    expect(screen.getByLabelText('Share anonymous usage data')).toHaveProp('value', false);

    await fireEvent(toggle, 'valueChange', true);
    expect(useSettingsStore.getState().analyticsEnabled).toBe(true);
  });

  it('shows a saved "off" choice', async () => {
    useSettingsStore.setState({ analyticsEnabled: false });

    await renderSettings();

    expect(screen.getByLabelText('Share anonymous usage data')).toHaveProp('value', false);
  });

  it('opens How to play', async () => {
    const user = userEvent.setup();
    const router = await renderSettings();

    await user.press(screen.getByRole('button', { name: 'How to play' }));

    expect(router.getPathname()).toBe('/how-to-play');
    expect(screen.getByRole('heading', { name: 'How to play' })).toBeOnTheScreen();
  });

  it('shows the app version', async () => {
    await renderSettings();

    expect(screen.getByText(`Version ${appJson.expo.version}`)).toBeOnTheScreen();
  });
});
