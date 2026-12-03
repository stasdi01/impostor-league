import { normalizeText, textTokens, wordCount } from './text';

describe('normalizeText', () => {
  it('lowercases, removes accents and collapses spaces', () => {
    expect(normalizeText('  Luka   Modrić ')).toBe('luka modric');
    expect(normalizeText('Fenerbahçe')).toBe('fenerbahce');
  });

  it('handles letters that keep their accent after decomposition', () => {
    expect(normalizeText('Đorđević Ødegaard Błaszczykowski Großkreutz Æ Œ Iı')).toBe(
      'dordevic odegaard blaszczykowski grosskreutz ae oe ii',
    );
  });
});

describe('textTokens', () => {
  it('splits on spaces, hyphens, dots and apostrophes', () => {
    expect(textTokens("Shaquille O'Neal")).toEqual(['shaquille', 'o', 'neal']);
    expect(textTokens('Saint-Étienne')).toEqual(['saint', 'etienne']);
    expect(textTokens('A.C. Milan')).toEqual(['a', 'c', 'milan']);
  });

  it('returns nothing for blank text', () => {
    expect(textTokens('   ')).toEqual([]);
  });
});

describe('wordCount', () => {
  it('counts words separated by spaces', () => {
    expect(wordCount('Croatia')).toBe(1);
    expect(wordCount(' Real   Madrid ')).toBe(2);
    expect(wordCount('')).toBe(0);
  });
});
