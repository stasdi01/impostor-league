import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { MIN_PLAYERS } from '@/game';
import { useRoundStore } from '@/store/roundStore';
import { useSetupStore } from '@/store/setupStore';

import { Button } from './Button';

/** Setup: "Start game", or "Add at least 3 players" while the group is too small (PRD 5.2). */
export function StartGame() {
  const router = useRouter();
  const tooFewPlayers = useSetupStore((state) => state.players.length < MIN_PLAYERS);
  const startRound = useRoundStore((state) => state.startRound);

  const start = () => {
    startRound();
    router.push('/game/cards');
  };

  return (
    <View className="pt-4">
      {tooFewPlayers && (
        <Text className="mb-3 text-center font-body-regular text-body-sm text-text-muted">
          Add at least {MIN_PLAYERS} players
        </Text>
      )}
      <Button label="Start game" disabled={tooFewPlayers} onPress={start} />
    </View>
  );
}
