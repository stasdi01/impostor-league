import { controlHeight, radius, spacing, touchTarget } from './spacing';

describe('spacing', () => {
  it('stays on the 4-point grid', () => {
    for (const value of Object.values(spacing)) {
      expect(value % 4).toBe(0);
    }
  });

  it('never allows touch targets under 44 points', () => {
    expect(touchTarget).toBeGreaterThanOrEqual(44);
  });

  it('makes every control at least as tall as a touch target, except segments inside a padded track', () => {
    expect(controlHeight.button).toBeGreaterThanOrEqual(touchTarget);
    // A 40-point segment sits in a track with 4 points of padding on each side: 48 points to tap.
    expect(controlHeight.segment + 2 * spacing[1]).toBeGreaterThanOrEqual(touchTarget);
  });

  it('has only positive radii', () => {
    for (const value of Object.values(radius)) {
      expect(value).toBeGreaterThan(0);
    }
  });
});
