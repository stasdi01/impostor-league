import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, Modal, Pressable, Text, View } from 'react-native';

import { useRoundStore } from '@/store/roundStore';
import { colors } from '@/theme';

import { Button } from './Button';
import { IconButton } from './IconButton';
import { CloseIcon } from './icons';

function LeaveRoundDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onStay} statusBarTranslucent>
      <View className="flex-1 justify-center bg-scrim px-6">
        <Pressable
          aria-label="Stay in this round"
          className="absolute bottom-0 left-0 right-0 top-0"
          onPress={onStay}
        />
        <View className="rounded-resultBox bg-surface p-5" role="alert">
          <Text role="heading" className="font-heading-bold text-title-sm text-text">
            Leave this round?
          </Text>
          <Text className="mt-2 font-body-regular text-body text-text-muted">
            You go back to setup. Your players and settings stay.
          </Text>
          <View className="mt-5 flex-row gap-3">
            <View className="flex-1">
              <Button label="Stay" variant="secondary" onPress={onStay} />
            </View>
            <View className="flex-1">
              <Button label="Leave" onPress={onLeave} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/**
 * The close (X) button of the round screens and the "Leave this round?" dialog (PRD 5.4). The
 * Android back button opens the same dialog while the screen is focused. Leave ends the round and
 * goes back to Setup with everything still filled in; Stay, a tap outside or back closes it.
 */
export function LeaveRoundButton() {
  const router = useRouter();
  const endRound = useRoundStore((state) => state.endRound);
  const [asking, setAsking] = useState(false);

  const leave = () => {
    setAsking(false);
    endRound();
    router.dismissTo('/setup');
  };

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        setAsking(true);
        return true;
      });
      return () => subscription.remove();
    }, []),
  );

  return (
    <>
      <IconButton label="Leave this round" onPress={() => setAsking(true)}>
        <CloseIcon color={colors.text} size={22} />
      </IconButton>
      {asking && <LeaveRoundDialog onStay={() => setAsking(false)} onLeave={leave} />}
    </>
  );
}
