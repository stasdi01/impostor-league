import type { MotionPreference } from './useMotionPreference';
import { motion } from '@/theme';

/**
 * How screens change (PRD 6.3: slide/fade, about 250 ms). "fade_from_bottom" fades the new screen
 * in while it slides up a little. Android plays its built-in version (about 210–350 ms in,
 * 150–250 ms out) and ignores the duration; iOS uses the duration. Reduce motion: a plain fade.
 */
export function screenTransition(motionPreference: MotionPreference) {
  return {
    animation: motionPreference === 'full' ? 'fade_from_bottom' : 'fade',
    animationDuration: motion.screenTransition,
  } as const;
}
