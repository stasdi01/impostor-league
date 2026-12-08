import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { CloseIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { colors, fontSize } from '@/theme';

const steps = [
  'Pass the phone around. Each player holds the card to see their word.',
  'The app picks who starts. Go around the circle and give one clue each.',
  'Talk it out and vote out loud for the impostor.',
  'Tap reveal to see who it really was.',
] as const;

const modes = [
  {
    name: 'Impostor',
    description: 'The impostor knows their role. They get no word, only a small hint.',
  },
  {
    name: 'Different player',
    description: 'The impostor gets a related word and does not know they are the impostor.',
  },
] as const;

/** Size of the numbered circles, from the design canvas. */
const stepNumberSize = 30;

/** How to play: four steps and the two modes (PRD 5.3). */
export default function HowToPlayScreen() {
  const router = useRouter();

  return (
    <Screen testID="how-to-play-screen">
      <View className="-mr-2 flex-row justify-end">
        <IconButton label="Close" onPress={() => router.back()}>
          <CloseIcon color={colors.text} size={22} />
        </IconButton>
      </View>
      <ScrollView className="flex-1">
        <Text role="heading" className="mb-6 mt-1 font-heading-bold text-role text-text">
          How to play
        </Text>
        <View className="gap-4">
          {steps.map((step, i) => (
            <View key={step} className="flex-row items-start gap-3">
              <View
                aria-hidden
                className="items-center justify-center rounded-pill bg-accent"
                style={{ width: stepNumberSize, height: stepNumberSize }}
              >
                <Text className="font-body-semibold text-body-sm text-on-accent">{i + 1}</Text>
              </View>
              <Text
                aria-label={`Step ${i + 1}: ${step}`}
                className="mt-1 flex-1 font-body-regular text-body text-text"
                style={{ lineHeight: fontSize.body * 1.5 }}
              >
                {step}
              </Text>
            </View>
          ))}
        </View>
        <Text role="heading" className="mb-3 mt-8 font-body-medium text-label text-text-muted">
          Two modes
        </Text>
        <View className="gap-3 pb-4">
          {modes.map((mode) => (
            <View key={mode.name} className="rounded-modeCard bg-surface px-4 py-3">
              <Text className="font-body-semibold text-body text-text">{mode.name}</Text>
              <Text
                className="mt-1 font-body-regular text-label text-text-muted"
                style={{ lineHeight: fontSize.label * 1.45 }}
              >
                {mode.description}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View className="pt-4">
        <Button label="Got it" variant="secondary" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
