import { colors, type ColorToken } from './colors';

/** WCAG 2 contrast ratio between two #RRGGBB colors. */
function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('colors', () => {
  it('uses six-digit hex values for every token', () => {
    for (const value of Object.values(colors)) {
      expect(value).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  const textPairs: [ColorToken, ColorToken][] = [
    ['text', 'bg'],
    ['textMuted', 'bg'],
    ['text', 'surface'],
    ['textMuted', 'surface'],
    ['accent', 'bg'],
    ['onAccent', 'accent'],
    ['bg', 'text'],
    ['crewCardText', 'crewCard'],
    ['crewCardLabel', 'crewCard'],
    ['onImpostor', 'impostor'],
    ['onImpostorLabel', 'impostor'],
  ];

  it.each(textPairs)('%s on %s has at least 4.5:1 contrast', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
