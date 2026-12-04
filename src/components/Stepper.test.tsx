import { render, screen, userEvent } from '@testing-library/react-native';

import { Stepper } from './Stepper';

function renderStepper(value: number, onChange = jest.fn()) {
  return render(
    <Stepper
      value={value}
      min={1}
      max={3}
      onChange={onChange}
      decreaseLabel="Fewer impostors"
      increaseLabel="More impostors"
    />,
  );
}

describe('Stepper', () => {
  it('shows the value', async () => {
    await renderStepper(2);

    expect(screen.getByText('2')).toBeOnTheScreen();
  });

  it('steps down and up by one', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    await renderStepper(2, onChange);

    await user.press(screen.getByRole('button', { name: 'Fewer impostors' }));
    await user.press(screen.getByRole('button', { name: 'More impostors' }));

    expect(onChange.mock.calls).toEqual([[1], [3]]);
  });

  it('disables − at the minimum', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    await renderStepper(1, onChange);

    const fewer = screen.getByRole('button', { name: 'Fewer impostors' });
    expect(fewer).toBeDisabled();
    await user.press(fewer);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'More impostors' })).toBeEnabled();
  });

  it('disables + at the maximum', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    await renderStepper(3, onChange);

    const more = screen.getByRole('button', { name: 'More impostors' });
    expect(more).toBeDisabled();
    await user.press(more);
    expect(onChange).not.toHaveBeenCalled();
  });
});
