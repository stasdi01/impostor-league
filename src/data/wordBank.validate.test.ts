import basketball from './basketball.json';
import football from './football.json';
import { POOL_MINIMUMS, validateWordBank } from './validateWordBank';

// Run with `npm run validate:words`. Lists every problem in the real word bank,
// including pools that are smaller than their minimum size.
describe('word bank', () => {
  it('has no problems', () => {
    expect(validateWordBank({ football, basketball }, { minimums: POOL_MINIMUMS })).toEqual([]);
  });
});
