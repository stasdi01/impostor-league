import { useFonts } from 'expo-font';
import { renderRouter, screen } from 'expo-router/testing-library';
import * as SplashScreen from 'expo-splash-screen';

import RootLayout from '../../app/_layout';
import HomeScreen from '../../app/index';

jest.mock('expo-font', () => ({
  useFonts: jest.fn(),
}));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  hideAsync: jest.fn(() => Promise.resolve()),
}));

const mockUseFonts = jest.mocked(useFonts);
const mockHideAsync = jest.mocked(SplashScreen.hideAsync);

function renderApp() {
  return renderRouter({ _layout: RootLayout, index: HomeScreen });
}

describe('Root layout', () => {
  beforeEach(() => {
    mockHideAsync.mockClear();
  });

  it('keeps the splash screen up from app start', () => {
    expect(SplashScreen.preventAutoHideAsync).toHaveBeenCalled();
  });

  it('keeps the splash screen and shows nothing while fonts load', async () => {
    mockUseFonts.mockReturnValue([false, null]);

    await renderApp();

    expect(screen.queryByText(/Impostor\s+League/)).not.toBeOnTheScreen();
    expect(mockHideAsync).not.toHaveBeenCalled();
  });

  it('hides the splash screen and opens Home once fonts are loaded', async () => {
    mockUseFonts.mockReturnValue([true, null]);

    const router = await renderApp();

    expect(router.getPathname()).toBe('/');
    expect(screen.getByText(/Impostor\s+League/)).toBeOnTheScreen();
    expect(mockHideAsync).toHaveBeenCalledTimes(1);
  });

  it('still opens Home if the fonts fail to load', async () => {
    mockUseFonts.mockReturnValue([false, new Error('font failed')]);

    await renderApp();

    expect(screen.getByText(/Impostor\s+League/)).toBeOnTheScreen();
    expect(mockHideAsync).toHaveBeenCalledTimes(1);
  });

  it('asks for every font family the theme uses', async () => {
    mockUseFonts.mockReturnValue([true, null]);

    await renderApp();

    expect(mockUseFonts).toHaveBeenCalledWith(
      expect.objectContaining({
        SpaceGrotesk_500Medium: expect.anything(),
        SpaceGrotesk_700Bold: expect.anything(),
        Inter_400Regular: expect.anything(),
        Inter_500Medium: expect.anything(),
        Inter_600SemiBold: expect.anything(),
      }),
    );
  });
});
