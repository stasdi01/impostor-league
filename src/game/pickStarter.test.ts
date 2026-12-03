import { pickStarter } from './pickStarter';
import { createSeededRandom } from './random';

const players = ['Marko', 'Ana', 'Jovan', 'Luka', 'Mia', 'Stefan'];

describe('pickStarter', () => {
  it('never picks an impostor, over many seeds', () => {
    const impostors = ['Jovan', 'Mia'];

    for (let seed = 0; seed < 2_000; seed += 1) {
      const starter = pickStarter({
        players,
        impostors,
        lastStarter: null,
        random: createSeededRandom(seed),
      });
      expect(impostors).not.toContain(starter);
    }
  });

  it('never picks the last starter when 2 or more non-impostors can start', () => {
    for (let seed = 0; seed < 2_000; seed += 1) {
      const starter = pickStarter({
        players: ['Marko', 'Ana', 'Jovan'],
        impostors: ['Jovan'],
        lastStarter: 'Marko',
        random: createSeededRandom(seed),
      });
      expect(starter).toBe('Ana');
    }
  });

  it('matches the last starter without caring about case or spaces', () => {
    const starter = pickStarter({
      players: ['Marko', 'Ana', 'Jovan'],
      impostors: ['Jovan'],
      lastStarter: ' marko ',
      random: () => 0,
    });

    expect(starter).toBe('Ana');
  });

  it('lets the last starter start again when they are the only non-impostor', () => {
    const starter = pickStarter({
      players: ['Marko', 'Ana', 'Jovan'],
      impostors: ['Ana', 'Jovan'],
      lastStarter: 'Marko',
      random: () => 0.5,
    });

    expect(starter).toBe('Marko');
  });

  it('can pick any non-impostor when there was no previous starter', () => {
    const seen = new Set<string>();

    for (let seed = 0; seed < 500; seed += 1) {
      seen.add(
        pickStarter({
          players,
          impostors: ['Jovan'],
          lastStarter: null,
          random: createSeededRandom(seed),
        }),
      );
    }

    expect([...seen].sort()).toEqual(['Ana', 'Luka', 'Marko', 'Mia', 'Stefan']);
  });

  it('ignores a last starter who is no longer in the group', () => {
    const seen = new Set<string>();

    for (let seed = 0; seed < 500; seed += 1) {
      seen.add(
        pickStarter({
          players: ['Marko', 'Ana', 'Jovan'],
          impostors: ['Jovan'],
          lastStarter: 'Someone else',
          random: createSeededRandom(seed),
        }),
      );
    }

    expect([...seen].sort()).toEqual(['Ana', 'Marko']);
  });

  it('picks each allowed starter about equally often', () => {
    const counts = new Map<string, number>();
    const random = createSeededRandom(99);
    const runs = 40_000;

    for (let run = 0; run < runs; run += 1) {
      const starter = pickStarter({ players, impostors: ['Mia'], lastStarter: 'Marko', random });
      counts.set(starter, (counts.get(starter) ?? 0) + 1);
    }

    expect([...counts.keys()].sort()).toEqual(['Ana', 'Jovan', 'Luka', 'Stefan']);
    for (const count of counts.values()) {
      expect(Math.abs(count - runs / 4) / (runs / 4)).toBeLessThan(0.05);
    }
  });

  it('throws when every player is an impostor', () => {
    expect(() =>
      pickStarter({
        players: ['Marko', 'Ana'],
        impostors: ['Marko', 'Ana'],
        lastStarter: null,
        random: () => 0,
      }),
    ).toThrow(RangeError);
  });
});
