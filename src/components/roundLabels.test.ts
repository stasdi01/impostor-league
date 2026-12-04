import { modeLabel, wordInfo } from './roundLabels';

describe('modeLabel', () => {
  it('names both modes', () => {
    expect(modeLabel('impostor')).toBe('Impostor mode');
    expect(modeLabel('different-player')).toBe('Different player');
  });
});

describe('wordInfo', () => {
  it.each([
    ['football', 'player', 'Football · player'],
    ['football', 'club', 'Football · club'],
    ['basketball', 'player', 'Basketball · player'],
    ['basketball', 'club', 'Basketball · team'],
  ] as const)('%s %s is "%s"', (sport, category, expected) => {
    expect(wordInfo({ sport, category })).toBe(expected);
  });
});
