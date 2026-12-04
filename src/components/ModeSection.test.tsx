import { render, screen, userEvent } from '@testing-library/react-native';

import { defaultSetup, useSetupStore } from '@/store/setupStore';

import { ModeSection } from './ModeSection';

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
});

describe('ModeSection', () => {
  it('shows both modes with their explanation, Impostor picked by default', async () => {
    await render(<ModeSection />);

    expect(screen.getByRole('radio', { name: 'Impostor' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Different player' })).not.toBeChecked();
    expect(screen.getByText('Knows they are the impostor. Gets a hint.')).toBeOnTheScreen();
    expect(screen.getByText('Gets a related word. Does not know.')).toBeOnTheScreen();
  });

  it('saves the mode the user picks', async () => {
    const user = userEvent.setup();
    await render(<ModeSection />);

    await user.press(screen.getByRole('radio', { name: 'Different player' }));

    expect(useSetupStore.getState().mode).toBe('different-player');
    expect(screen.getByRole('radio', { name: 'Different player' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Impostor' })).not.toBeChecked();
  });

  it('lowers the impostor count when the new mode allows fewer', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: ['A', 'B', 'C', 'D', 'E'], impostorCount: 3 });
    await render(<ModeSection />);

    await user.press(screen.getByRole('radio', { name: 'Different player' }));

    expect(useSetupStore.getState().impostorCount).toBe(2);
  });
});
