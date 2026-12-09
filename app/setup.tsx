import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { IconButton } from '@/components/IconButton';
import { BackIcon } from '@/components/icons';
import { ImpostorsSection } from '@/components/ImpostorsSection';
import { ModeSection } from '@/components/ModeSection';
import { PlayersSection } from '@/components/PlayersSection';
import { Screen } from '@/components/Screen';
import { StartGame } from '@/components/StartGame';
import { SportCategorySection } from '@/components/SportCategorySection';
import { useMotionPreference } from '@/components/useMotionPreference';
import { colors, motion } from '@/theme';

export default function SetupScreen() {
  const router = useRouter();
  const sectionsLayout =
    useMotionPreference() === 'full' ? LinearTransition.duration(motion.chipIn) : undefined;

  return (
    <Screen testID="setup-screen">
      <View className="-ml-2 mb-5 flex-row items-center gap-2">
        <IconButton label="Back" onPress={() => router.back()}>
          <BackIcon color={colors.text} size={22} />
        </IconButton>
        <Text role="heading" className="font-heading-bold text-title text-text">
          Game setup
        </Text>
      </View>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        <PlayersSection />
        {/* When the chip list gains or loses a row, the sections below glide along with it. */}
        <Animated.View layout={sectionsLayout}>
          <SportCategorySection />
          <ModeSection />
          <ImpostorsSection />
        </Animated.View>
      </ScrollView>
      <StartGame />
    </Screen>
  );
}
