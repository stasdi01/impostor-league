/** Motion timings in milliseconds (PRD 6.3). */
export const motion = {
  screenTransition: 250,
  cardReveal: 550,
  cardHide: 400,
  doneButtonFadeIn: 250,
  whoStartsSpin: 1500,
  resultPause: 800,
  /** The impostor's avatar and name scaling in after the pause. */
  resultScaleIn: 450,
  /** A player chip sliding in when added; the other chips move over in the same time. */
  chipIn: 220,
  /** A player chip shrinking out when removed. */
  chipOut: 160,
  /** A simple fade, used instead of flips and spins with Reduce motion. */
  fade: 200,
  /** Small overshoot used for the card flip (cubic-bezier control points). */
  overshootBezier: [0.34, 1.56, 0.64, 1],
  /** Scale of a button while pressed. */
  pressScale: 0.97,
  /** How fast a button scales down when pressed and back when let go. */
  pressDuration: 100,
  /** Scale of the final name when the Who starts spin stops. */
  whoStartsPopScale: 1.18,
  /** The final name growing to the pop scale, then settling back. */
  whoStartsPopIn: 180,
  whoStartsPopOut: 220,
} as const;
