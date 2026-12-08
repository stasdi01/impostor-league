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

/**
 * Font sizes in points, taken from the design canvas. Named by what they are for,
 * so `text-display` is 44 here (not a Tailwind default size).
 */
export const fontSize = {
  /** Helper text under a control: "Up to 3 with 6 players", mode descriptions. */
  caption: 12,
  /** Section labels and small notes: "Players · 6", "player 2 of 6". */
  label: 13,
  /** Chips, segmented controls, secondary card text. */
  'body-sm': 14,
  /** Default body text: "Who starts", "Go around the circle". */
  body: 15,
  /** Home subtitle. */
  'body-lg': 16,
  /** Text on full-width buttons. */
  button: 17,
  /** Impostor hint pill. */
  hint: 18,
  /** Card prompt and result word boxes: "Hold to reveal". */
  'title-sm': 20,
  /** Screen titles and the impostor count: "Game setup". */
  title: 26,
  /** The word on Result: "The word was Luka Modrić". */
  'result-word': 28,
  /** Impostor card role line: "You're the impostor". */
  role: 32,
  /** Card screen heading: "Ana's turn". */
  heading: 34,
  /** The secret word on the card. */
  word: 38,
  /** Home title and the impostor name on Result. */
  display: 44,
  /** The spinning name on Who starts. */
  spin: 52,
} as const;
