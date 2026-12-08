import { colors, type ColorToken } from './colors';

/** Puts a #RRGGBBAA color over an opaque #RRGGBB color and returns the #RRGGBB result. */
function blend(top: string, bottom: string): string {
  const alpha = parseInt(top.slice(7, 9), 16) / 255;
  const channel = (i: number) => {
    const value =
      parseInt(top.slice(i, i + 2), 16) * alpha +
      parseInt(bottom.slice(i, i + 2), 16) * (1 - alpha);
    return Math.round(value).toString(16).padStart(2, '0').toUpperCase();
  };
  return `#${[1, 3, 5].map(channel).join('')}`;
}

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

/** CIE76 colour difference between two #RRGGBB colors (D65 white). Above about 10 reads as a different colour. */
function deltaE(a: string, b: string): number {
  const lab = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * bl) / 0.95047);
    const y = f(0.2126 * r + 0.7152 * g + 0.0722 * bl);
    const z = f((0.0193 * r + 0.1192 * g + 0.9505 * bl) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  };
  const [la, lb] = [lab(a), lab(b)];
  return Math.hypot(...la.map((v, i) => v - lb[i]));
}

describe('colors', () => {
  it('uses six-digit hex values for every token, plus alpha only for overlays', () => {
    const overlays: ColorToken[] = ['impostorHintPill', 'scrim'];
    for (const [token, value] of Object.entries(colors)) {
      const pattern = overlays.includes(token as ColorToken) ? /^#[0-9A-F]{8}$/ : /^#[0-9A-F]{6}$/;
      expect(value).toMatch(pattern);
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
    ['onCrewBadge', 'crewBadge'],
    ['error', 'surface'],
    ['error', 'bg'],
  ];

  it.each(textPairs)('%s on %s has at least 4.5:1 contrast', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('onImpostor on the hint pill (over impostor purple) has at least 4.5:1 contrast', () => {
    const pill = blend(colors.impostorHintPill, colors.impostor);
    expect(contrastRatio(colors.onImpostor, pill)).toBeGreaterThanOrEqual(4.5);
  });

  it('the "+ Add" chip border has at least 3:1 contrast with the background', () => {
    expect(contrastRatio(colors.addChipBorder, colors.bg)).toBeGreaterThanOrEqual(3);
  });

  it('an off switch track has at least 3:1 contrast with the card, and the thumb shows on it', () => {
    expect(contrastRatio(colors.switchTrackOff, colors.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(colors.text, colors.switchTrackOff)).toBeGreaterThanOrEqual(3);
  });

  it('the error colour is clearly different from the accent (CIE76 delta E of at least 20)', () => {
    expect(deltaE(colors.error, colors.accent)).toBeGreaterThanOrEqual(20);
  });
});
