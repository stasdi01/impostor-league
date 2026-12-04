import { render, screen, userEvent } from '@testing-library/react-native';

import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'football', label: 'Football' },
  { value: 'basketball', label: 'Basketball' },
] as const;

describe('SegmentedControl', () => {
  it('shows the options as a named radio group with the current value checked', async () => {
    await render(
      <SegmentedControl label="Sport" options={options} value="football" onChange={jest.fn()} />,
    );

    expect(screen.getByLabelText('Sport')).toHaveProp('role', 'radiogroup');
    expect(screen.getByRole('radio', { name: 'Football' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Basketball' })).not.toBeChecked();
  });

  it('reports the option the user picks', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    await render(
      <SegmentedControl label="Sport" options={options} value="football" onChange={onChange} />,
    );

    await user.press(screen.getByRole('radio', { name: 'Basketball' }));

    expect(onChange).toHaveBeenCalledWith('basketball');
  });
});
