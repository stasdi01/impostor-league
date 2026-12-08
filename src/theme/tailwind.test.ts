import { colors } from './colors';
import { fontSize, fonts } from './fonts';
import { controlHeight, radius, spacing } from './spacing';
import { tailwindTheme } from './tailwind';

describe('tailwindTheme', () => {
  it('offers only the theme colors, in kebab-case', () => {
    expect(tailwindTheme.colors).toEqual({
      transparent: 'transparent',
      bg: colors.bg,
      surface: colors.surface,
      border: colors.border,
      text: colors.text,
      'text-muted': colors.textMuted,
      accent: colors.accent,
      'on-accent': colors.onAccent,
      'crew-card': colors.crewCard,
      'crew-card-text': colors.crewCardText,
      'crew-card-label': colors.crewCardLabel,
      impostor: colors.impostor,
      'on-impostor': colors.onImpostor,
      'on-impostor-label': colors.onImpostorLabel,
      'add-chip-border': colors.addChipBorder,
      'crew-badge': colors.crewBadge,
      'on-crew-badge': colors.onCrewBadge,
      'impostor-hint-pill': colors.impostorHintPill,
      scrim: colors.scrim,
      error: colors.error,
      'switch-track-off': colors.switchTrackOff,
    });
  });

  it('uses the point values of the spacing, radius and font size tokens', () => {
    expect(tailwindTheme.spacing['4']).toBe(`${spacing[4]}px`);
    expect(Object.keys(tailwindTheme.spacing)).toHaveLength(Object.keys(spacing).length);
    expect(tailwindTheme.borderRadius.button).toBe(`${radius.button}px`);
    expect(tailwindTheme.fontSize.display).toBe(`${fontSize.display}px`);
    expect(Object.keys(tailwindTheme.fontSize)).toHaveLength(Object.keys(fontSize).length);
  });

  it('adds the control heights as h-button and h-segment', () => {
    expect(tailwindTheme.extend.height).toEqual({
      button: `${controlHeight.button}px`,
      segment: `${controlHeight.segment}px`,
    });
  });

  it('maps every font family class to a loaded font', () => {
    expect(tailwindTheme.fontFamily['heading-bold']).toEqual([fonts.heading.bold]);
    expect(tailwindTheme.fontFamily['body-regular']).toEqual([fonts.body.regular]);
    expect(Object.keys(tailwindTheme.fontFamily)).toHaveLength(5);
  });

  it('keeps font size names apart from color names, so text-<name> is never ambiguous', () => {
    const colorNames = Object.keys(tailwindTheme.colors);
    for (const size of Object.keys(tailwindTheme.fontSize)) {
      expect(colorNames).not.toContain(size);
    }
  });
});
