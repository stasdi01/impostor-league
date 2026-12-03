import { radius, spacing, touchTarget } from './spacing';

describe('spacing', () => {
  it('stays on the 4-point grid', () => {
    for (const value of Object.values(spacing)) {
      expect(value % 4).toBe(0);
    }
  });

  it('never allows touch targets under 44 points', () => {
    expect(touchTarget).toBeGreaterThanOrEqual(44);
  });

  it('has only positive radii', () => {
    for (const value of Object.values(radius)) {
      expect(value).toBeGreaterThan(0);
    }
  });
});
