import { fonts } from './fonts';
import { fontSources } from './fontSources';

describe('fontSources', () => {
  it('loads a font file for every font family token', () => {
    const families = [...Object.values(fonts.heading), ...Object.values(fonts.body)];

    expect(Object.keys(fontSources).sort()).toEqual(families.sort());
    for (const family of families) {
      expect(fontSources[family]).toBeDefined();
    }
  });
});
