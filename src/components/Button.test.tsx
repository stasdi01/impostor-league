import { render, screen, userEvent } from '@testing-library/react-native';

import { haptics } from '@/lib/haptics';

import { Button } from './Button';

jest.mock('@/lib/haptics', () => ({
  haptics: { primaryButton: jest.fn() },
}));

beforeEach(() => {
  jest.mocked(haptics.primaryButton).mockClear();
});

describe('Button', () => {
  it('shows its label as a button', async () => {
    await render(<Button label="New game" onPress={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'New game' })).toBeOnTheScreen();
  });

  it('calls onPress when tapped', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="New game" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'New game' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('works as a secondary button', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="How to play" variant="secondary" onPress={onPress} />);

    await user.press(screen.getByRole('button', { name: 'How to play' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses when disabled', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(<Button label="Start game" disabled onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Start game' });
    expect(button).toBeDisabled();
    await user.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });

  it('gives a light haptic for a primary button', async () => {
    const user = userEvent.setup();
    await render(<Button label="New game" onPress={jest.fn()} />);

    await user.press(screen.getByRole('button', { name: 'New game' }));

    expect(haptics.primaryButton).toHaveBeenCalledTimes(1);
  });

  it('gives no haptic for a secondary button', async () => {
    const user = userEvent.setup();
    await render(<Button label="How to play" variant="secondary" onPress={jest.fn()} />);

    await user.press(screen.getByRole('button', { name: 'How to play' }));

    expect(haptics.primaryButton).not.toHaveBeenCalled();
  });
});
