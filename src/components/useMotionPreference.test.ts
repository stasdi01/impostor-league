import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import * as Reanimated from 'react-native-reanimated';

import { useMotionPreference } from './useMotionPreference';

function lastReduceMotionListener(spy: jest.SpyInstance) {
  return spy.mock.calls.filter(([event]) => event === 'reduceMotionChanged').at(-1)?.[1] as (
    enabled: boolean,
  ) => void;
}

describe('useMotionPreference', () => {
  it('uses full motion when the phone does not ask for less', async () => {
    const { result } = await renderHook(() => useMotionPreference());

    expect(result.current).toBe('full');
  });

  it('uses fades from the first render when Reduce motion was on at app start', async () => {
    const atStart = jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true);

    const { result } = await renderHook(() => useMotionPreference());

    expect(result.current).toBe('fade');
    atStart.mockRestore();
  });

  it('follows the setting when it changes while the app runs', async () => {
    const addListener = jest.spyOn(AccessibilityInfo, 'addEventListener');
    const { result } = await renderHook(() => useMotionPreference());

    await act(async () => lastReduceMotionListener(addListener)(true));
    expect(result.current).toBe('fade');

    await act(async () => lastReduceMotionListener(addListener)(false));
    expect(result.current).toBe('full');
    addListener.mockRestore();
  });
});
