import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

/** "full": flips, spins and pops (PRD 6.3). "fade": simple fades for Reduce motion. */
export type MotionPreference = 'full' | 'fade';

/**
 * Whether the phone asks for less motion (Reduce motion on iOS, Remove animations on Android).
 * Starts from Reanimated's reading at app start, so the first render is already right, and
 * follows changes while the app runs.
 */
export function useMotionPreference(): MotionPreference {
  const reducedAtStart = useReducedMotion();
  const [reduced, setReduced] = useState(reducedAtStart);

  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription.remove();
  }, []);

  return reduced ? 'fade' : 'full';
}
