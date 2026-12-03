import * as theme from './index';

describe('theme index', () => {
  it('exports every token group', () => {
    expect(Object.keys(theme).sort()).toEqual(
      [
        'colors',
        'fontSize',
        'fonts',
        'fontSources',
        'motion',
        'radius',
        'spacing',
        'touchTarget',
      ].sort(),
    );
  });
});
