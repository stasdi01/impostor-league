import { Text, View } from 'react-native';

import { impostorRange } from '@/game';
import { useSetupStore } from '@/store/setupStore';

import { Stepper } from './Stepper';

/** Setup: how many impostors, with the limit for the mode and player count (PRD 5.2). */
export function ImpostorsSection() {
  const playerCount = useSetupStore((state) => state.players.length);
  const mode = useSetupStore((state) => state.mode);
  const impostorCount = useSetupStore((state) => state.impostorCount);
  const setImpostorCount = useSetupStore((state) => state.setImpostorCount);
  const { min, max } = impostorRange(mode, playerCount);

  return (
    <View className="mt-5 flex-row items-center justify-between">
      <View>
        <Text className="font-body-medium text-body text-text">Impostors</Text>
        <Text className="font-body-regular text-caption text-text-muted">
          Up to {max} with {playerCount} {playerCount === 1 ? 'player' : 'players'}
        </Text>
      </View>
      <Stepper
        value={impostorCount}
        min={min}
        max={max}
        onChange={setImpostorCount}
        decreaseLabel="Fewer impostors"
        increaseLabel="More impostors"
      />
    </View>
  );
}
