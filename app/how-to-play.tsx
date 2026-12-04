import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { CloseIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { colors } from '@/theme';

export default function HowToPlayScreen() {
  const router = useRouter();

  return (
    <Screen testID="how-to-play-screen">
      <View className="-mr-2 flex-row justify-end">
        <IconButton label="Close" onPress={() => router.back()}>
          <CloseIcon color={colors.text} size={22} />
        </IconButton>
      </View>
      <Text role="heading" className="mb-6 mt-1 font-heading-bold text-role text-text">
        How to play
      </Text>
    </Screen>
  );
}
