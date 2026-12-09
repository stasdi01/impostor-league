import * as Haptics from 'expo-haptics';

/**
 * The app's haptics (PRD 6.4), the only place that calls expo-haptics. Works on Android and iOS.
 * A haptic is a nice extra: if the phone cannot play it, nothing happens and the game goes on.
 */
function play(feedback: Promise<void>): void {
  feedback.catch(() => undefined);
}

export const haptics = {
  /** The card flips open. */
  cardFlip: () => play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Each name tick of the Who starts spin. */
  spinTick: () => play(Haptics.selectionAsync()),
  /** The Who starts spin stops on the starter. */
  spinStop: () => play(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** The impostor is revealed on the result. */
  impostorRevealed: () => play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  /** A primary button is pressed. */
  primaryButton: () => play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
} as const;
