import { Text } from 'react-native';

import { Screen } from '@/components/Screen';

/** Result. For now only the title; the result itself comes in its own step. */
export default function ResultScreen() {
  return (
    <Screen testID="result-screen">
      <Text role="heading" className="mt-6 font-heading-bold text-title text-text">
        The impostor was…
      </Text>
    </Screen>
  );
}
