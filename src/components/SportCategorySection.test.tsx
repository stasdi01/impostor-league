import { render, screen, userEvent } from '@testing-library/react-native';

import { defaultSetup, useSetupStore } from '@/store/setupStore';

import { SportCategorySection } from './SportCategorySection';

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
});

describe('SportCategorySection', () => {
  it('starts on Football and Players', async () => {
    await render(<SportCategorySection />);

    expect(screen.getByRole('radio', { name: 'Football' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Players' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Clubs' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Mix' })).toBeOnTheScreen();
  });

  it('shows the saved sport and category', async () => {
    useSetupStore.setState({ sport: 'basketball', category: 'mix' });

    await render(<SportCategorySection />);

    expect(screen.getByRole('radio', { name: 'Basketball' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Mix' })).toBeChecked();
  });

  it('saves the sport and category the user picks', async () => {
    const user = userEvent.setup();
    await render(<SportCategorySection />);

    await user.press(screen.getByRole('radio', { name: 'Basketball' }));
    await user.press(screen.getByRole('radio', { name: 'Teams' }));

    expect(useSetupStore.getState()).toMatchObject({ sport: 'basketball', category: 'clubs' });
    expect(screen.getByRole('radio', { name: 'Teams' })).toBeChecked();
  });

  it('calls clubs "Teams" in basketball and "Clubs" in football', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ category: 'clubs' });
    await render(<SportCategorySection />);

    await user.press(screen.getByRole('radio', { name: 'Basketball' }));
    expect(screen.getByRole('radio', { name: 'Teams' })).toBeChecked();
    expect(screen.queryByRole('radio', { name: 'Clubs' })).not.toBeOnTheScreen();

    await user.press(screen.getByRole('radio', { name: 'Football' }));
    expect(screen.getByRole('radio', { name: 'Clubs' })).toBeChecked();
  });
});
