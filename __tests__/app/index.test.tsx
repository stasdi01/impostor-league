import { render, screen } from '@testing-library/react-native';

import HomeScreen from '../../app/index';

describe('Home screen', () => {
  it('shows the app name and subtitle', async () => {
    await render(<HomeScreen />);

    expect(screen.getByText('Impostor League')).toBeOnTheScreen();
    expect(screen.getByText('Find the fake fan')).toBeOnTheScreen();
  });
});
