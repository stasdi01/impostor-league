import { motion } from './motion';

describe('motion', () => {
  it('hides the card faster than it reveals it', () => {
    expect(motion.cardHide).toBeLessThan(motion.cardReveal);
  });

  it('keeps the press scale a slight scale-down', () => {
    expect(motion.pressScale).toBeGreaterThan(0.9);
    expect(motion.pressScale).toBeLessThan(1);
  });

  it('keeps the press feedback quick', () => {
    expect(motion.pressDuration).toBeLessThanOrEqual(150);
  });
});
