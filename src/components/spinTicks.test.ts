import { spinTicks } from './spinTicks';

const players = ['Marko', 'Ana', 'Jovan'];

describe('spinTicks', () => {
  it('starts at once and stops on the starter after the whole spin', () => {
    const ticks = spinTicks(players, 'Ana', 1500);

    expect(ticks[0]).toEqual({ name: 'Marko', at: 0 });
    expect(ticks.at(-1)).toEqual({ name: 'Ana', at: 1500 });
  });

  it('goes round the players in seating order before the last name', () => {
    const names = spinTicks(players, 'Jovan', 1500)
      .slice(0, -1)
      .map((tick) => tick.name);

    expect(names.slice(0, 6)).toEqual(['Marko', 'Ana', 'Jovan', 'Marko', 'Ana', 'Jovan']);
  });

  it('slows down: every gap is longer than the one before', () => {
    const times = spinTicks(players, 'Ana', 1500).map((tick) => tick.at);
    const gaps = times.slice(1).map((time, i) => time - times[i]!);

    gaps.slice(1).forEach((gap, i) => expect(gap).toBeGreaterThan(gaps[i]!));
  });
});
