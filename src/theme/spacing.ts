/** Spacing scale in points (4-point grid). */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

/** Corner radii from the design canvas. */
export const radius = {
  segmentItem: 11,
  segment: 14,
  modeCard: 16,
  button: 18,
  resultBox: 20,
  card: 28,
  pill: 999,
} as const;

/** Fixed heights of controls from the design canvas. Used as `h-button`, `h-segment`. */
export const controlHeight = {
  /** Full-width buttons: "New game", "Start game", "Done, pass the phone". */
  button: 58,
  /** One option in a segmented control. */
  segment: 40,
} as const;

/** Minimum size of any touch target (PRD 6.5). */
export const touchTarget = 44;
