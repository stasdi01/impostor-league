import { renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '../../app/_layout';
import HomeScreen from '../../app/index';

describe('Root layout', () => {
  it('opens on the Home screen', async () => {
    const router = await renderRouter({ _layout: RootLayout, index: HomeScreen });

    expect(router.getPathname()).toBe('/');
    expect(screen.getByText('Impostor League')).toBeOnTheScreen();
  });
});
