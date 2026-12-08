import { Text, View } from 'react-native';

import { initials } from './initials';

/** Avatar sizes: one impostor (from the design canvas), or several side by side. */
const sizes = { large: 112, small: 72 } as const;

type Props = { name: string; size?: keyof typeof sizes };

/** A purple circle with the impostor's initials (Result screen). */
export function ImpostorAvatar({ name, size = 'large' }: Props) {
  return (
    <View
      aria-hidden
      className="items-center justify-center rounded-pill bg-impostor"
      style={{ width: sizes[size], height: sizes[size] }}
    >
      <Text
        className={`font-heading-bold text-on-impostor ${size === 'large' ? 'text-word' : 'text-title'}`}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
