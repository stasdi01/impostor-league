import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { defaultSetup, useSetupStore } from '@/store/setupStore';

import { PlayersSection } from './PlayersSection';

const players = () => useSetupStore.getState().players;

beforeEach(() => {
  useSetupStore.setState(defaultSetup);
});

async function addPlayer(name: string) {
  const user = userEvent.setup();
  await user.press(screen.getByRole('button', { name: 'Add player' }));
  await user.type(screen.getByLabelText('Player name'), name);
  await user.press(screen.getByRole('button', { name: 'Add' }));
}

describe('PlayersSection', () => {
  it('shows the players in seating order and how many there are', async () => {
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan'] });

    await render(<PlayersSection />);

    expect(screen.getByText('Players · 3')).toBeOnTheScreen();
    const buttons = screen.getAllByRole('button');
    ['Marko', 'Ana', 'Jovan', 'Add player'].forEach((name, index) => {
      expect(buttons[index]).toHaveAccessibleName(name);
    });
    expect(buttons).toHaveLength(4);
  });

  it('says the group was saved from last time when Setup opens with a group', async () => {
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan'] });

    await render(<PlayersSection />);

    expect(screen.getByText('Saved from last time')).toBeOnTheScreen();
  });

  it('does not say "saved from last time" for a new group', async () => {
    await render(<PlayersSection />);

    expect(screen.queryByText('Saved from last time')).not.toBeOnTheScreen();
  });

  it('adds a player from the "+ Add" chip', async () => {
    await render(<PlayersSection />);

    await addPlayer('Marko');

    expect(players()).toEqual(['Marko']);
    expect(screen.getByRole('button', { name: 'Marko' })).toBeOnTheScreen();
    expect(screen.queryByRole('heading', { name: 'Add player' })).not.toBeOnTheScreen();
  });

  it('adds a player from the keyboard Done key', async () => {
    const user = userEvent.setup();
    await render(<PlayersSection />);

    await user.press(screen.getByRole('button', { name: 'Add player' }));
    await user.type(screen.getByLabelText('Player name'), 'Marko');
    await fireEvent(screen.getByLabelText('Player name'), 'submitEditing');

    expect(players()).toEqual(['Marko']);
  });

  it('rejects a duplicate name and keeps the dialog open', async () => {
    useSetupStore.setState({ players: ['Ana'] });
    await render(<PlayersSection />);

    await addPlayer('ana');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Someone in the group already has this name.',
    );
    expect(players()).toEqual(['Ana']);
  });

  it('asks for a name when it is empty', async () => {
    await render(<PlayersSection />);

    await addPlayer('   ');

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a name.');
  });

  it('rejects a name longer than 20 characters', async () => {
    await render(<PlayersSection />);

    await addPlayer('a'.repeat(21));

    expect(screen.getByRole('alert')).toHaveTextContent('Use 20 characters or fewer.');
  });

  it('hides the error as soon as the name is changed', async () => {
    const user = userEvent.setup();
    await render(<PlayersSection />);
    await addPlayer('   ');

    await user.type(screen.getByLabelText('Player name'), 'M');

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen();
  });

  it('closes without adding on Cancel', async () => {
    const user = userEvent.setup();
    await render(<PlayersSection />);

    await user.press(screen.getByRole('button', { name: 'Add player' }));
    await user.type(screen.getByLabelText('Player name'), 'Marko');
    await user.press(screen.getByRole('button', { name: 'Cancel' }));

    expect(players()).toEqual([]);
    expect(screen.queryByLabelText('Player name')).not.toBeOnTheScreen();
  });

  it('closes when tapping outside the dialog', async () => {
    const user = userEvent.setup();
    await render(<PlayersSection />);

    await user.press(screen.getByRole('button', { name: 'Add player' }));
    await user.press(screen.getByLabelText('Close'));

    expect(screen.queryByLabelText('Player name')).not.toBeOnTheScreen();
  });

  it('renames a player from their chip', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan'] });
    await render(<PlayersSection />);

    await user.press(screen.getByRole('button', { name: 'Ana' }));
    expect(screen.getByRole('heading', { name: 'Edit player' })).toBeOnTheScreen();
    await user.clear(screen.getByLabelText('Player name'));
    await user.type(screen.getByLabelText('Player name'), 'Mia');
    await user.press(screen.getByRole('button', { name: 'Save' }));

    expect(players()).toEqual(['Marko', 'Mia', 'Jovan']);
  });

  it('removes a player from their chip', async () => {
    const user = userEvent.setup();
    useSetupStore.setState({ players: ['Marko', 'Ana', 'Jovan'] });
    await render(<PlayersSection />);

    await user.press(screen.getByRole('button', { name: 'Ana' }));
    await user.press(screen.getByRole('button', { name: 'Remove' }));

    expect(players()).toEqual(['Marko', 'Jovan']);
    expect(screen.queryByRole('button', { name: 'Ana' })).not.toBeOnTheScreen();
    expect(screen.queryByLabelText('Player name')).not.toBeOnTheScreen();
  });

  it('hides "+ Add" at 15 players', async () => {
    useSetupStore.setState({ players: Array.from({ length: 15 }, (_, i) => `Player ${i + 1}`) });

    await render(<PlayersSection />);

    expect(screen.queryByRole('button', { name: 'Add player' })).not.toBeOnTheScreen();
  });
});
