/** One name shown during the Who starts spin, `at` milliseconds after the spin starts. */
export type SpinTick = { name: string; at: number };

/** Number of names shown, the last one being the starter. */
const tickCount = 14;
/** Gap between the first two names; the gaps then grow so the spin slows down. */
const firstGap = 40;

/**
 * The names the Who starts spin shows, in order, ending on the starter after `duration` ms.
 * The names go round the seating order; the starter comes from the engine (PRD 4.4), this only
 * decides how the spin looks.
 */
export function spinTicks(
  players: readonly string[],
  starter: string,
  duration: number,
): SpinTick[] {
  const growth =
    (duration - (tickCount - 1) * firstGap) / (((tickCount - 1) * (tickCount - 2)) / 2);
  const ticks: SpinTick[] = [];
  let at = 0;
  for (let i = 0; i < tickCount - 1; i += 1) {
    ticks.push({ name: players[i % players.length] ?? starter, at: Math.round(at) });
    at += firstGap + growth * i;
  }
  ticks.push({ name: starter, at: duration });
  return ticks;
}
