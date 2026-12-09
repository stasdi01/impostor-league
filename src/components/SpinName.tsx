import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { motion } from '@/theme';

import { spinTicks } from './spinTicks';
import { useMotionPreference } from './useMotionPreference';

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
 * The Who starts name (PRD 5.5, 6.3, 6.4). Full motion: the names tick through the players for
 * about 1.5 s, slowing down, with a selection haptic on each tick; the last name pops and turns
 * orange, with a success haptic. Reduce motion: no ticking; after the same pause the starter
 * fades in. It runs once.
 */
export function SpinName({ players, starter, stopped, onStop }: Props) {
  // Decided once, when the screen opens: the spin is not restarted if the setting changes.
  const [fullMotion] = useState(useMotionPreference() === 'full');
  const [name, setName] = useState(() => {
    if (stopped) return starter;
    return fullMotion ? (players[0] ?? starter) : '';
  });
  const [done, setDone] = useState(stopped);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(stopped || fullMotion ? 1 : 0);
  const nameStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  useEffect(() => {
    if (stopped) {
      return;
    }
    const stop = () => {
      setName(starter);
      setDone(true);
      haptics.spinStop();
      onStop();
    };
    if (!fullMotion) {
      const timer = setTimeout(() => {
        stop();
        opacity.set(withTiming(1, { duration: motion.fade, reduceMotion: ReduceMotion.Never }));
      }, motion.whoStartsSpin);
      return () => clearTimeout(timer);
    }
    const ticks = spinTicks(players, starter, motion.whoStartsSpin);
    const timers = ticks.map((tick, i) =>
      setTimeout(() => {
        if (i < ticks.length - 1) {
          setName(tick.name);
          haptics.spinTick();
          return;
        }
        stop();
        scale.set(
          withSequence(
            withTiming(motion.whoStartsPopScale, {
              duration: motion.whoStartsPopIn,
              easing: Easing.bezier(...motion.overshootBezier),
            }),
            withTiming(1, { duration: motion.whoStartsPopOut }),
          ),
        );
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
      <Animated.View style={nameStyle}>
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
      </Animated.View>
    </View>
  );
}
