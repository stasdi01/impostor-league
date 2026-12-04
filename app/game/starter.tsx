import { Text } from 'react-native';

import { Screen } from '@/components/Screen';

/** Who starts. For now only the title; the spin comes in its own step. */
export default function StarterScreen() {
  return (
    <Screen testID="starter-screen">
      <Text role="heading" className="mt-6 font-heading-bold text-title text-text">
        Who starts
      </Text>
    </Screen>
  );
}
