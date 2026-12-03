import type { WordEntry } from '@/game';

import { POOL_MINIMUMS, validateWordBank } from './validateWordBank';

function entry(overrides: Partial<WordEntry> = {}): WordEntry {
  return {
    id: 'fb-p-modric',
    name: 'Luka Modrić',
    sport: 'football',
    category: 'player',
    hints: ['Croatia', 'Midfielder'],
    decoys: ['fb-p-rakitic', 'fb-p-kroos'],
    ...overrides,
  };
}

const rakitic = entry({
  id: 'fb-p-rakitic',
  name: 'Ivan Rakitić',
  hints: ['Croatia', 'Sevilla'],
  decoys: ['fb-p-modric', 'fb-p-kroos'],
});
const kroos = entry({
  id: 'fb-p-kroos',
  name: 'Toni Kroos',
  hints: ['Germany', 'Passing'],
  decoys: ['fb-p-modric', 'fb-p-rakitic'],
});

function check(football: unknown[], basketball: unknown[] = []) {
  return validateWordBank({ football, basketball });
}

describe('validateWordBank', () => {
  it('accepts a valid word bank', () => {
    expect(check([entry(), rakitic, kroos])).toEqual([]);
  });

  it('accepts an empty word bank when minimums are off', () => {
    expect(check([])).toEqual([]);
  });

  describe('file shape', () => {
    it.each([
      ['not an object', 'text'],
      ['null', null],
      ['a missing field', { id: 'fb-p-x', name: 'X', sport: 'football', category: 'player' }],
      ['an unknown sport', { ...entry(), sport: 'tennis' }],
      ['an unknown category', { ...entry(), category: 'coach' }],
      ['hints that are not text', { ...entry(), hints: [1, 2] }],
    ])('reports an item that is %s', (_, value) => {
      expect(check([value])).toEqual(['football.json item 1: is not a valid word entry']);
    });

    it('reports a word in the wrong sport file', () => {
      expect(check([], [entry()])).toEqual([
        'fb-p-modric: is in basketball.json but its sport is football',
      ]);
    });
  });

  describe('ids and names', () => {
    it('reports an id used twice', () => {
      expect(check([entry(), { ...rakitic, id: 'fb-p-modric' }, kroos])).toContain(
        'fb-p-modric: id is used more than once',
      );
    });

    it.each(['bb-p-modric', 'fb-c-modric', 'fb-p-Modric', 'fb-p-', 'fb-p-luka_modric'])(
      'reports the badly formed id %p',
      (id) => {
        expect(
          check([entry({ id, decoys: ['fb-p-rakitic', 'fb-p-kroos'] }), rakitic, kroos]),
        ).toContain(`${id}: id must look like "fb-p-name-in-lowercase"`);
      },
    );

    it('reports the same name twice in one sport, ignoring case and accents', () => {
      expect(check([entry(), { ...rakitic, name: 'luka modric' }, kroos])).toContain(
        'fb-p-rakitic: name "luka modric" is also used by fb-p-modric',
      );
    });

    it('allows the same club name in football and basketball', () => {
      const footballReal = entry({
        id: 'fb-c-real-madrid',
        name: 'Real Madrid',
        category: 'club',
        hints: ['Spain', 'White shirts'],
        decoys: ['fb-c-barcelona', 'fb-c-atletico'],
      });
      const basketballReal = entry({
        id: 'bb-c-real-madrid',
        name: 'Real Madrid',
        sport: 'basketball',
        category: 'club',
        hints: ['Spain', 'EuroLeague'],
        decoys: ['bb-c-barcelona', 'bb-c-baskonia'],
      });

      const problems = check([footballReal], [basketballReal]);

      expect(problems.filter((problem) => problem.includes('also used by'))).toEqual([]);
    });

    it.each([' Luka Modrić', 'Luka  Modrić', '   '])('reports the name %p', (name) => {
      expect(check([entry({ name }), rakitic, kroos])).toContain(
        'fb-p-modric: name must not be blank or have extra spaces',
      );
    });
  });

  describe('hints', () => {
    it.each([[['Croatia']], [['Croatia', 'Midfielder', 'Real Madrid', 'Number 10']]])(
      'reports %p as the wrong number of hints',
      (hints) => {
        expect(check([entry({ hints }), rakitic, kroos])).toContain(
          `fb-p-modric: needs 2-3 hints, has ${hints.length}`,
        );
      },
    );

    it('reports a hint with more than 3 words or no words', () => {
      const problems = check([
        entry({ hints: ['Croatia', 'Very good at passing', ' '] }),
        rakitic,
        kroos,
      ]);

      expect(problems).toContain('fb-p-modric: hint "Very good at passing" must have 1-3 words');
      expect(problems).toContain('fb-p-modric: hint " " must have 1-3 words');
    });

    it('reports the same hint twice, ignoring case and accents', () => {
      expect(check([entry({ hints: ['Croatia', 'croatia'] }), rakitic, kroos])).toContain(
        'fb-p-modric: has the same hint twice',
      );
    });

    it('reports a hint with part of the name, ignoring case and accents', () => {
      expect(check([entry({ hints: ['Croatia', 'Modric era'] }), rakitic, kroos])).toContain(
        'fb-p-modric: hint "Modric era" contains "modric" from the name',
      );
    });

    it('compares whole words only', () => {
      const lukaku = entry({
        id: 'fb-p-lukaku',
        name: 'Romelu Lukaku',
        hints: ['Belgium', 'Striker'],
        decoys: ['fb-p-rakitic', 'fb-p-kroos'],
      });

      expect(check([entry({ hints: ['Croatia', 'Lukaku era'] }), rakitic, kroos, lukaku])).toEqual(
        [],
      );
    });

    it('lets short name parts like "FC" appear in hints', () => {
      const barcelona = entry({
        id: 'fb-c-barcelona',
        name: 'FC Barcelona',
        category: 'club',
        hints: ['Catalonia', 'FC rivalry'],
        decoys: ['fb-c-real-madrid', 'fb-c-atletico'],
      });
      const real = entry({
        id: 'fb-c-real-madrid',
        name: 'Real Madrid',
        category: 'club',
        hints: ['Spain', 'White shirts'],
        decoys: ['fb-c-barcelona', 'fb-c-atletico'],
      });
      const atletico = entry({
        id: 'fb-c-atletico',
        name: 'Atlético Madrid',
        category: 'club',
        hints: ['Spain', 'Red and white'],
        decoys: ['fb-c-barcelona', 'fb-c-real-madrid'],
      });

      expect(check([barcelona, real, atletico])).toEqual([]);
    });
  });

  describe('decoys', () => {
    it.each([[['fb-p-rakitic']], [['a', 'b', 'c', 'd', 'e']]])(
      'reports %p as the wrong number of decoys',
      (decoys) => {
        expect(check([entry({ decoys }), rakitic, kroos])).toContain(
          `fb-p-modric: needs 2-4 decoys, has ${decoys.length}`,
        );
      },
    );

    it('reports the same decoy twice', () => {
      expect(check([entry({ decoys: ['fb-p-kroos', 'fb-p-kroos'] }), rakitic, kroos])).toContain(
        'fb-p-modric: has the same decoy twice',
      );
    });

    it('reports a decoy that does not exist', () => {
      expect(check([entry({ decoys: ['fb-p-kroos', 'fb-p-nobody'] }), rakitic, kroos])).toContain(
        'fb-p-modric: decoy "fb-p-nobody" does not exist',
      );
    });

    it('reports a word used as its own decoy', () => {
      expect(check([entry({ decoys: ['fb-p-kroos', 'fb-p-modric'] }), rakitic, kroos])).toContain(
        'fb-p-modric: cannot be its own decoy',
      );
    });

    it('reports a decoy from another sport or category', () => {
      const club = entry({
        id: 'fb-c-real-madrid',
        name: 'Real Madrid',
        category: 'club',
        hints: ['Spain', 'White shirts'],
        decoys: ['fb-c-real-madrid', 'fb-c-real-madrid'],
      });
      const jokic = entry({
        id: 'bb-p-jokic',
        name: 'Nikola Jokić',
        sport: 'basketball',
        hints: ['Serbia', 'Center'],
        decoys: ['bb-p-x', 'bb-p-y'],
      });

      const problems = check(
        [entry({ decoys: ['fb-c-real-madrid', 'bb-p-jokic'] }), rakitic, kroos, club],
        [jokic],
      );

      expect(problems).toContain(
        'fb-p-modric: decoy "fb-c-real-madrid" must have the same sport and category',
      );
      expect(problems).toContain(
        'fb-p-modric: decoy "bb-p-jokic" must have the same sport and category',
      );
    });
  });

  describe('pool minimums', () => {
    it('skips pool sizes unless minimums are given', () => {
      expect(check([entry(), rakitic, kroos])).toEqual([]);
    });

    it('reports every pool below its minimum', () => {
      expect(
        validateWordBank(
          { football: [entry(), rakitic, kroos], basketball: [] },
          { minimums: POOL_MINIMUMS },
        ),
      ).toEqual([
        'football/player: has 3 words, needs at least 200',
        'football/club: has 0 words, needs at least 100',
        'basketball/player: has 0 words, needs at least 150',
        'basketball/club: has 0 words, needs at least 50',
      ]);
    });

    it('accepts pools that meet their minimums', () => {
      const minimums = {
        'football/player': 3,
        'football/club': 0,
        'basketball/player': 0,
        'basketball/club': 0,
      };

      expect(
        validateWordBank({ football: [entry(), rakitic, kroos], basketball: [] }, { minimums }),
      ).toEqual([]);
    });
  });
});
