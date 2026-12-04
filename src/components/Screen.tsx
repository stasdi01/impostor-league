import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/theme';

type ScreenProps = {
  children: React.ReactNode;
  testID?: string;
};

/** A full screen on the app background, with side margins and room for the system bars. */
export function Screen({ children, testID }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      testID={testID}
      className="flex-1 bg-bg px-6"
      style={{ paddingTop: insets.top + spacing[4], paddingBottom: insets.bottom + spacing[4] }}
    >
      {children}
    </View>
  );
}
