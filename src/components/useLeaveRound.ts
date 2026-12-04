import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Alert, BackHandler } from 'react-native';

import { useRoundStore } from '@/store/roundStore';

/**
 * "Leave this round?" (PRD 5.4): asks before leaving, then ends the round and goes back to
 * Setup with everything still filled in. The Android back button asks the same question while
 * the screen is focused. Returns the function for the close (X) button.
 */
export function useLeaveRound(): () => void {
  const router = useRouter();
  const endRound = useRoundStore((state) => state.endRound);

  const confirmLeave = useCallback(() => {
    Alert.alert('Leave this round?', 'You go back to setup. Your players and settings stay.', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => {
          endRound();
          router.dismissTo('/setup');
        },
      },
    ]);
  }, [endRound, router]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        confirmLeave();
        return true;
      });
      return () => subscription.remove();
    }, [confirmLeave]),
  );

  return confirmLeave;
}
