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
