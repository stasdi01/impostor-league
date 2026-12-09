import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Card } from '@/game';

import { haptics } from '@/lib/haptics';

import { RevealCard } from './RevealCard';

jest.mock('@/lib/haptics', () => ({ haptics: { cardFlip: jest.fn() } }));

const label = 'Press and hold to reveal your card';

async function renderCard(card: Card, onReveal = jest.fn()) {
  await render(<RevealCard card={card} wordInfo="Football · player" onReveal={onReveal} />);
  return screen.getByRole('button', { name: label });
}

describe('RevealCard', () => {
  it('starts hidden, with the hold prompt', async () => {
    await renderCard({ player: 'Ana', type: 'crewmate', word: 'Luka Modrić' });

    expect(screen.getByText('Hold to reveal')).toBeOnTheScreen();
    expect(screen.getByText('Everyone else looks away')).toBeOnTheScreen();
    expect(screen.queryByText('Luka Modrić')).not.toBeOnTheScreen();
  });

  it('shows the card while held and hides it again on release', async () => {
    const card = await renderCard({ player: 'Ana', type: 'crewmate', word: 'Luka Modrić' });

    await fireEvent(card, 'pressIn');
    expect(screen.getByText('Luka Modrić')).toBeOnTheScreen();
    expect(screen.queryByText('Hold to reveal')).not.toBeOnTheScreen();

    await fireEvent(card, 'pressOut');
    expect(screen.queryByText('Luka Modrić')).not.toBeOnTheScreen();
    expect(screen.getByText('Hold to reveal')).toBeOnTheScreen();
  });

  it('reports every reveal', async () => {
    const onReveal = jest.fn();
    const card = await renderCard(
      { player: 'Ana', type: 'crewmate', word: 'Luka Modrić' },
      onReveal,
    );

    await fireEvent(card, 'pressIn');
    await fireEvent(card, 'pressOut');
    await fireEvent(card, 'pressIn');

    expect(onReveal).toHaveBeenCalledTimes(2);
  });

  it('shows a crewmate the Crewmate badge, the word and what kind of word it is', async () => {
    const card = await renderCard({ player: 'Ana', type: 'crewmate', word: 'Luka Modrić' });

    await fireEvent(card, 'pressIn');

    expect(screen.getByText('Crewmate')).toBeOnTheScreen();
    expect(screen.getByText('Your word')).toBeOnTheScreen();
    expect(screen.getByText('Football · player')).toBeOnTheScreen();
  });

  it('shows an impostor their role and hint, and no word', async () => {
    const card = await renderCard({ player: 'Jovan', type: 'impostor', hint: 'Real Madrid' });

    await fireEvent(card, 'pressIn');

    expect(screen.getByText("You're the impostor")).toBeOnTheScreen();
    expect(screen.getByText('Your hint')).toBeOnTheScreen();
    expect(screen.getByText('Real Madrid')).toBeOnTheScreen();
    expect(screen.queryByText('Your word')).not.toBeOnTheScreen();
  });

  it('shows a Different player card with the word and no role', async () => {
    const card = await renderCard({ player: 'Jovan', type: 'word', word: 'Ivan Rakitić' });

    await fireEvent(card, 'pressIn');

    expect(screen.getByText('Ivan Rakitić')).toBeOnTheScreen();
    expect(screen.getByText('Football · player')).toBeOnTheScreen();
    expect(screen.queryByText('Crewmate')).not.toBeOnTheScreen();
    expect(screen.queryByText("You're the impostor")).not.toBeOnTheScreen();
  });

  it('gives a light haptic each time the card opens, not when it closes', async () => {
    jest.mocked(haptics.cardFlip).mockClear();
    const card = await renderCard({ player: 'Ana', type: 'crewmate', word: 'Luka Modrić' });

    await fireEvent(card, 'pressIn');
    expect(haptics.cardFlip).toHaveBeenCalledTimes(1);

    await fireEvent(card, 'pressOut');
    expect(haptics.cardFlip).toHaveBeenCalledTimes(1);
  });
});
