import { InvalidSetupError, type SetupErrorCode } from './errors';
import { checkPlayerName, normalizeName, validateSetup } from './validateSetup';
import type { Setup } from './types';

function setup(overrides: Partial<Setup> = {}): Setup {
  return {
    players: ['Marko', 'Ana', 'Jovan', 'Luka'],
    sport: 'football',
    category: 'players',
    mode: 'impostor',
    impostorCount: 1,
    ...overrides,
  };
}

function errorCode(fn: () => void): SetupErrorCode | undefined {
  try {
    fn();
  } catch (error) {
    if (error instanceof InvalidSetupError) {
      return error.code;
    }
    throw error;
  }
  return undefined;
}

const names = (count: number) => Array.from({ length: count }, (_, i) => `Player ${i + 1}`);

describe('validateSetup', () => {
  it('accepts a valid setup', () => {
    expect(() => validateSetup(setup())).not.toThrow();
  });

  it('accepts 3 and 15 players', () => {
    expect(() => validateSetup(setup({ players: names(3) }))).not.toThrow();
    expect(() => validateSetup(setup({ players: names(15) }))).not.toThrow();
  });

  it.each([0, 1, 2])('rejects %i players with TOO_FEW_PLAYERS', (count) => {
    expect(errorCode(() => validateSetup(setup({ players: names(count) })))).toBe(
      'TOO_FEW_PLAYERS',
    );
  });

  it('rejects 16 players with TOO_MANY_PLAYERS', () => {
    expect(errorCode(() => validateSetup(setup({ players: names(16) })))).toBe('TOO_MANY_PLAYERS');
  });

  it.each(['', '   '])('rejects the name %p with EMPTY_NAME', (name) => {
    expect(errorCode(() => validateSetup(setup({ players: ['Marko', name, 'Ana'] })))).toBe(
      'EMPTY_NAME',
    );
  });

  it('accepts a 20-character name and rejects 21 characters with NAME_TOO_LONG', () => {
    const twenty = 'A'.repeat(20);
    expect(() => validateSetup(setup({ players: ['Marko', twenty, 'Ana'] }))).not.toThrow();
    expect(errorCode(() => validateSetup(setup({ players: ['Marko', `${twenty}B`, 'Ana'] })))).toBe(
      'NAME_TOO_LONG',
    );
  });

  it('measures name length after trimming', () => {
    const padded = `  ${'A'.repeat(20)}  `;
    expect(() => validateSetup(setup({ players: ['Marko', padded, 'Ana'] }))).not.toThrow();
  });

  it.each([
    ['Ana', 'Ana'],
    ['Ana', 'ana'],
    ['Ana', ' ANA '],
  ])('rejects %p and %p together with DUPLICATE_NAME', (first, second) => {
    expect(errorCode(() => validateSetup(setup({ players: ['Marko', first, second] })))).toBe(
      'DUPLICATE_NAME',
    );
  });

  it.each([1.5, Number.NaN])('rejects %p impostors with INVALID_IMPOSTOR_COUNT', (count) => {
    expect(errorCode(() => validateSetup(setup({ impostorCount: count })))).toBe(
      'INVALID_IMPOSTOR_COUNT',
    );
  });

  it.each([0, -1])('rejects %i impostors with TOO_FEW_IMPOSTORS', (count) => {
    expect(errorCode(() => validateSetup(setup({ impostorCount: count })))).toBe(
      'TOO_FEW_IMPOSTORS',
    );
  });

  it('rejects more impostors than the Impostor mode limit with TOO_MANY_IMPOSTORS', () => {
    expect(() => validateSetup(setup({ players: names(4), impostorCount: 2 }))).not.toThrow();
    expect(errorCode(() => validateSetup(setup({ players: names(4), impostorCount: 3 })))).toBe(
      'TOO_MANY_IMPOSTORS',
    );
  });

  it('uses the stricter Different player mode limit', () => {
    expect(
      errorCode(() =>
        validateSetup(setup({ mode: 'different-player', players: names(4), impostorCount: 2 })),
      ),
    ).toBe('TOO_MANY_IMPOSTORS');
  });

  it('throws an InvalidSetupError with a readable message', () => {
    expect(() => validateSetup(setup({ players: names(2) }))).toThrow(InvalidSetupError);
    expect(() => validateSetup(setup({ players: names(2) }))).toThrow(
      'Need at least 3 players, got 2.',
    );
  });

  it('returns no code when nothing is thrown', () => {
    expect(errorCode(() => validateSetup(setup()))).toBeUndefined();
  });
});

describe('normalizeName', () => {
  it('trims and lowercases', () => {
    expect(normalizeName('  Luka Modrić ')).toBe('luka modrić');
  });
});

describe('InvalidSetupError', () => {
  it('is an Error with a name and a code', () => {
    const error = new InvalidSetupError('EMPTY_NAME', 'message');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('InvalidSetupError');
    expect(error.code).toBe('EMPTY_NAME');
    expect(error.message).toBe('message');
  });
});

describe('checkPlayerName', () => {
  const others = ['Marko', 'Ana'];

  it('accepts a new name', () => {
    expect(checkPlayerName('Jovan', others)).toBeNull();
  });

  it('accepts names of 1 and 20 characters after trimming', () => {
    expect(checkPlayerName('  J  ', others)).toBeNull();
    expect(checkPlayerName(` ${'a'.repeat(20)} `, others)).toBeNull();
  });

  it('rejects an empty or blank name with EMPTY_NAME', () => {
    expect(checkPlayerName('', others)).toBe('EMPTY_NAME');
    expect(checkPlayerName('   ', others)).toBe('EMPTY_NAME');
  });

  it('rejects a name longer than 20 characters with NAME_TOO_LONG', () => {
    expect(checkPlayerName('a'.repeat(21), others)).toBe('NAME_TOO_LONG');
  });

  it('rejects a duplicate, ignoring case and spaces, with DUPLICATE_NAME', () => {
    expect(checkPlayerName(' ana ', others)).toBe('DUPLICATE_NAME');
    expect(checkPlayerName('MARKO', others)).toBe('DUPLICATE_NAME');
  });

  it('lets a player keep their own name when renaming (own name left out)', () => {
    expect(checkPlayerName('ana', ['Marko'])).toBeNull();
  });
});
