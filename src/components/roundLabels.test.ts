import { joinNames, modeLabel, wordInfo } from './roundLabels';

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

describe('joinNames', () => {
  it.each([
    [[], ''],
    [['Jovan'], 'Jovan'],
    [['Jovan', 'Mia'], 'Jovan and Mia'],
    [['Jovan', 'Mia', 'Luka'], 'Jovan, Mia and Luka'],
  ])('%j is "%s"', (names, expected) => {
    expect(joinNames(names)).toBe(expected);
  });
});
