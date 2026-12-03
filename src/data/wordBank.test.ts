import { allWords, basketballWords, footballWords } from './wordBank';

describe('word bank loader', () => {
  it('keeps football words in the football file', () => {
    expect(footballWords.every((word) => word.sport === 'football')).toBe(true);
  });

  it('keeps basketball words in the basketball file', () => {
    expect(basketballWords.every((word) => word.sport === 'basketball')).toBe(true);
  });

  it('puts both sports into allWords', () => {
    expect(allWords).toEqual([...footballWords, ...basketballWords]);
  });
});
