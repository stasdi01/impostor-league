import { Text, View } from 'react-native';

import { fontSize } from '@/theme';

import { ImpostorAvatar } from './ImpostorAvatar';

/**
 * The impostors on Result: one large avatar and name (design canvas), or with 2–3 impostors
 * smaller avatars side by side, each name under its avatar.
 */
export function ResultImpostors({ names }: { names: readonly string[] }) {
  if (names.length === 1) {
    const name = names[0]!;
    return (
      <View className="items-center">
        <View className="mb-4 mt-5">
          <ImpostorAvatar name={name} />
        </View>
        <Text
          className="text-center font-heading-bold text-display text-text"
          style={{ letterSpacing: -1 }}
        >
          {name}
        </Text>
      </View>
    );
  }
  return (
    <View className="mt-5 w-full flex-row justify-center gap-3">
      {names.map((name) => (
        <View key={name} className="flex-1 items-center">
          <ImpostorAvatar name={name} size="small" />
          {/* Same row height for every name, so a long name that shrinks stays in line. */}
          <View className="mt-3 w-full justify-center" style={{ height: fontSize.title * 1.3 }}>
            <Text
              className="text-center font-heading-bold text-title text-text"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {name}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}
