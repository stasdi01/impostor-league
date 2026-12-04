import { useKeepAwake } from 'expo-keep-awake';
import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** The round: cards, Who starts and Result. The screen stays awake the whole time (PRD 5.4). */
export default function GameLayout() {
  useKeepAwake();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        // Leaving goes through "Leave this round?", never a swipe back.
        gestureEnabled: false,
      }}
    />
  );
}
