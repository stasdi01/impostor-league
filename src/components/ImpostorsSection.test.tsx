import { render, screen, userEvent } from '@testing-library/react-native';

import { defaultSetup, useSetupStore } from '@/store/setupStore';

import { ImpostorsSection } from './ImpostorsSection';

const sixPlayers = ['Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan'];

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
});

describe('ImpostorsSection', () => {
  it('shows the limit for the mode and player count', async () => {
    useSetupStore.setState({ players: sixPlayers });

    await render(<ImpostorsSection />);

    expect(screen.getByText('Impostors')).toBeOnTheScreen();
    expect(screen.getByText('Up to 3 with 6 players')).toBeOnTheScreen();
  });

  it('updates the limit when the mode changes', async () => {
    useSetupStore.setState({ players: ['A', 'B', 'C', 'D'] });
    await render(<ImpostorsSection />);
    expect(screen.getByText('Up to 2 with 4 players')).toBeOnTheScreen();

    await useSetupStore.getState().setMode('different-player');

    expect(await screen.findByText('Up to 1 with 4 players')).toBeOnTheScreen();
  });

  it('updates the limit and lowers the count when a player is removed', async () => {
    useSetupStore.setState({ players: ['A', 'B', 'C', 'D'], impostorCount: 2 });
    await render(<ImpostorsSection />);
    expect(screen.getByText('2')).toBeOnTheScreen();

    await useSetupStore.getState().removePlayer(3);

    expect(await screen.findByText('Up to 1 with 3 players')).toBeOnTheScreen();
    expect(screen.getByText('1')).toBeOnTheScreen();
  });

  it('says "player" for one player and still offers one impostor', async () => {
    useSetupStore.setState({ players: ['Marko'] });

    await render(<ImpostorsSection />);

    expect(screen.getByText('Up to 1 with 1 player')).toBeOnTheScreen();
  });

  it('saves the count from the stepper, within the limit', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: sixPlayers });
    await render(<ImpostorsSection />);

    await user.press(screen.getByRole('button', { name: 'More impostors' }));
    await user.press(screen.getByRole('button', { name: 'More impostors' }));

    expect(useSetupStore.getState().impostorCount).toBe(3);
    expect(screen.getByText('3')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'More impostors' })).toBeDisabled();

    await user.press(screen.getByRole('button', { name: 'Fewer impostors' }));
    expect(useSetupStore.getState().impostorCount).toBe(2);
  });
});
