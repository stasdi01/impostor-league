import basketball from './basketball.json';
import football from './football.json';
import { validateWordBank } from './validateWordBank';

// Run with `npm run validate:words`. Lists every problem in the real word bank.
// Pool size minimums are switched on once the pools are full (M2, last step).
describe('word bank', () => {
  it('has no problems', () => {
    expect(validateWordBank({ football, basketball })).toEqual([]);
  });
});
