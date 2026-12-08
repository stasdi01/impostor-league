import { initials } from './initials';

describe('initials', () => {
  it.each([
    ['Jovan', 'JO'],
    ['ana', 'AN'],
    ['Ana Marija', 'AM'],
    ['  Luka   Modrić Jr ', 'LM'],
    ['Đorđe', 'ĐO'],
    ['J', 'J'],
  ])('"%s" is "%s"', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
