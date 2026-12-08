import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, View } from 'react-native';

import { useRoundStore } from '@/store/roundStore';

import { Button } from './Button';

/**
 * Result buttons (PRD 4.3, 5.6). Play again starts a new round with the same setup and goes
 * straight to the first card. Change setup ends the round and goes back to Setup with
 * everything filled in; the Android back button does the same.
 */
export function ResultActions() {
  const router = useRouter();
  const startRound = useRoundStore((state) => state.startRound);
  const endRound = useRoundStore((state) => state.endRound);

  const playAgain = () => {
    startRound();
    router.replace('/game/cards');
  };

  const changeSetup = useCallback(() => {
    endRound();
    router.dismissTo('/setup');
  }, [endRound, router]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        changeSetup();
        return true;
      });
      return () => subscription.remove();
    }, [changeSetup]),
  );

  return (
    <View className="gap-3">
      <Button label="Play again" onPress={playAgain} />
      <Button label="Change setup" variant="secondary" onPress={changeSetup} />
    </View>
  );
}
