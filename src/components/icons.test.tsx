import { render, screen } from '@testing-library/react-native';

import {
  BackIcon,
  BallIcon,
  ChevronIcon,
  CloseIcon,
  FingerprintIcon,
  MaskIcon,
  MinusIcon,
  PlusIcon,
  SettingsIcon,
} from './icons';

const icons = {
  BackIcon,
  BallIcon,
  ChevronIcon,
  CloseIcon,
  FingerprintIcon,
  MaskIcon,
  MinusIcon,
  PlusIcon,
  SettingsIcon,
};

describe('icons', () => {
  it.each(Object.entries(icons))('%s draws at the given size and color', async (_, Icon) => {
    await render(<Icon testID="icon" color="#F26B1D" size={52} />);

    const icon = screen.getByTestId('icon', { includeHiddenElements: true });
    expect(icon).toHaveProp('width', 52);
    expect(icon).toHaveProp('stroke', '#F26B1D');
  });

  it('defaults to 24 points', async () => {
    await render(<CloseIcon testID="icon" color="#F5F2EC" />);

    expect(screen.getByTestId('icon', { includeHiddenElements: true })).toHaveProp('width', 24);
  });

  it('is hidden from screen readers, since its button has the label', async () => {
    await render(<CloseIcon testID="icon" color="#F5F2EC" />);

    expect(screen.queryByTestId('icon')).toBeNull();
  });
});
