import { Text, View } from 'react-native';

import { initials } from './initials';

/** Avatar size from the design canvas. */
const size = 112;

/** A purple circle with the impostor's initials (Result screen). */
export function ImpostorAvatar({ name }: { name: string }) {
  return (
    <View
      aria-hidden
      className="items-center justify-center rounded-pill bg-impostor"
      style={{ width: size, height: size }}
    >
      <Text className="font-heading-bold text-word text-on-impostor">{initials(name)}</Text>
    </View>
  );
}
