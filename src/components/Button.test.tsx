import { render, screen, userEvent } from '@testing-library/react-native';

import { Button } from './Button';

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
});
