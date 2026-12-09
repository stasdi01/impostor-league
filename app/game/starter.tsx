import { Redirect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { SpinName } from '@/components/SpinName';
import { LeaveRoundButton } from '@/components/LeaveRoundButton';
import { useRoundStore } from '@/store/roundStore';
import { fontSize } from '@/theme';

/** Who starts: the spin picks the first player to give a clue (PRD 5.5). */
export default function StarterScreen() {
  const router = useRouter();
  const round = useRoundStore((state) => state.round);
  const starterShown = useRoundStore((state) => state.starterShown);
  const markStarterShown = useRoundStore((state) => state.markStarterShown);

  if (!round) {
    return <Redirect href="/setup" />;
  }

  return (
    <Screen testID="starter-screen">
      <View className="-ml-2 flex-row">
        <LeaveRoundButton />
      </View>
      <Text className="-mt-4 text-center font-body-regular text-label text-text-muted">
        Everyone has seen their card
      </Text>
      <View className="flex-1 items-center justify-center">
        <Text role="heading" className="font-body-regular text-body text-text-muted">
          Who starts
        </Text>
        <SpinName
          players={round.cards.map((card) => card.player)}
          starter={round.starter}
          stopped={starterShown}
          onStop={markStarterShown}
        />
        <Text
          className="text-center font-body-regular text-body text-text-muted"
          style={{ lineHeight: fontSize.body * 1.5 }}
        >
          Go around the circle.{'\n'}One clue each, then vote out loud.
        </Text>
      </View>
      {starterShown ? (
        <Button label="Reveal impostor" onPress={() => router.replace('/game/result')} />
      ) : (
        <View className="h-button" />
      )}
    </Screen>
  );
}
