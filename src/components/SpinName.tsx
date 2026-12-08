import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { motion } from '@/theme';

import { spinTicks } from './spinTicks';

/** Height of the band around the name, from the design canvas. */
const bandHeight = 112;

type Props = {
  players: readonly string[];
  starter: string;
  /** Skip the spin and show the starter at once, e.g. when it was already shown. */
  stopped: boolean;
  /** Called once when the spin stops on the starter. */
  onStop: () => void;
};

/**
 * The Who starts name: ticks through the players for about 1.5 s and stops on the starter in
 * orange (PRD 5.5). It runs once; the scale pop and haptics come in M4.
 */
export function SpinName({ players, starter, stopped, onStop }: Props) {
  const [name, setName] = useState(stopped ? starter : (players[0] ?? starter));
  const [done, setDone] = useState(stopped);

  useEffect(() => {
    if (stopped) {
      return;
    }
    const ticks = spinTicks(players, starter, motion.whoStartsSpin);
    const timers = ticks.map((tick, i) =>
      setTimeout(() => {
        setName(tick.name);
        if (i === ticks.length - 1) {
          setDone(true);
          onStop();
        }
      }, tick.at),
    );
    return () => timers.forEach(clearTimeout);
    // The spin runs once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View
      className="my-5 w-full items-center justify-center border-y border-border"
      style={{ height: bandHeight }}
    >
      <Text
        className={`font-heading-bold text-spin ${done ? 'text-accent' : 'text-text'}`}
        style={{ letterSpacing: -1 }}
        numberOfLines={1}
        adjustsFontSizeToFit
        aria-live={done ? 'polite' : 'off'}
        aria-label={done ? `${starter} starts` : 'Picking who starts'}
      >
        {name}
      </Text>
    </View>
  );
}
