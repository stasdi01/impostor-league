import * as Haptics from 'expo-haptics';

import { haptics } from './haptics';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success' },
}));

const calls = {
  impactAsync: Haptics.impactAsync,
  notificationAsync: Haptics.notificationAsync,
};

describe('haptics (PRD 6.4)', () => {
  it.each([
    ['cardFlip', 'impactAsync', 'light'],
    ['primaryButton', 'impactAsync', 'light'],
    ['impostorRevealed', 'impactAsync', 'heavy'],
    ['spinStop', 'notificationAsync', 'success'],
  ] as const)('%s plays %s(%s)', (moment, call, style) => {
    haptics[moment]();

    expect(calls[call]).toHaveBeenCalledWith(style);
  });

  it('spinTick plays a selection tick', () => {
    haptics.spinTick();

    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });

  it('does nothing visible when the phone cannot play a haptic', async () => {
    jest.mocked(Haptics.impactAsync).mockRejectedValueOnce(new Error('no vibrator'));

    expect(() => haptics.cardFlip()).not.toThrow();
    await Promise.resolve();
  });
});
