import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { BallIcon, SettingsIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { useSetupStore } from '@/store/setupStore';
import { colors, fontSize, radius } from '@/theme';

const LOGO_TILE_SIZE = 96;

export default function HomeScreen() {
  const router = useRouter();
  const playerCount = useSetupStore((state) => state.players.length);

  return (
    <Screen testID="home-screen">
      <View className="flex-row justify-end">
        <IconButton label="Settings" outlined onPress={() => router.push('/settings')}>
          <SettingsIcon color={colors.textMuted} size={20} />
        </IconButton>
      </View>

      <View className="flex-1 items-center justify-center">
        <View
          className="mb-6 items-center justify-center bg-accent"
          style={{ width: LOGO_TILE_SIZE, height: LOGO_TILE_SIZE, borderRadius: radius.card }}
        >
          <BallIcon color={colors.onAccent} size={48} />
        </View>
        <Text
          className="text-center font-heading-bold text-display text-text"
          style={{ lineHeight: fontSize.display * 1.05, letterSpacing: -1 }}
        >
          {'Impostor\nLeague'}
        </Text>
        <Text className="mt-3 font-body-regular text-body-lg text-text-muted">
          Find the fake fan
        </Text>
      </View>

      <View className="gap-3">
        <Button label="New game" onPress={() => router.push('/setup')} />
        <Button
          label="How to play"
          variant="secondary"
          onPress={() => router.push('/how-to-play')}
        />
        {playerCount > 0 && (
          <Text className="mt-2 text-center font-body-regular text-label text-text-muted">
            Your group · {playerCount} {playerCount === 1 ? 'player' : 'players'}
          </Text>
        )}
      </View>
    </Screen>
  );
}
