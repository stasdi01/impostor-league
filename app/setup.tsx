import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { BackIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { colors } from '@/theme';

export default function SetupScreen() {
  const router = useRouter();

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
    </Screen>
  );
}
