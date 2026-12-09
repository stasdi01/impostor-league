import { motion } from '@/theme';

import { screenTransition } from './screenTransition';

describe('screenTransition', () => {
  it('fades and slides with full motion', () => {
    expect(screenTransition('full')).toEqual({
      animation: 'fade_from_bottom',
      animationDuration: motion.screenTransition,
    });
  });

  it('only fades with Reduce motion', () => {
    expect(screenTransition('fade').animation).toBe('fade');
  });
});
