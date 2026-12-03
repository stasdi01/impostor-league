/**
 * Font family names (PRD 6.2). They match the names the fonts are loaded under,
 * so `fontFamily` alone picks the weight; do not combine them with `fontWeight`.
 */
export const fonts = {
  heading: {
    medium: 'SpaceGrotesk_500Medium',
    bold: 'SpaceGrotesk_700Bold',
  },
  body: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
  },
} as const;

/** Font sizes in points, taken from the design canvas. */
export const fontSize = {
  xs: 12,
  sm: 13,
  md: 14,
  base: 15,
  lg: 16,
  xl: 17,
  '2xl': 18,
  '3xl': 20,
  '4xl': 26,
  '5xl': 32,
  '6xl': 34,
  '7xl': 38,
  '8xl': 44,
  '9xl': 52,
} as const;
