import { Pressable, Text, View } from 'react-native';

import type { Mode } from '@/game';
import { useSetupStore } from '@/store/setupStore';
import { fontSize } from '@/theme';

import { SectionLabel } from './SectionLabel';

const modes: readonly { value: Mode; label: string; description: string }[] = [
  {
    value: 'impostor',
    label: 'Impostor',
    description: 'Knows they are the impostor. Gets a hint.',
  },
  {
    value: 'different-player',
    label: 'Different player',
    description: 'Gets a related word. Does not know.',
  },
];

/** Setup: the two mode cards, each with a one-line explanation (PRD 5.2). */
export function ModeSection() {
  const mode = useSetupStore((state) => state.mode);
  const setMode = useSetupStore((state) => state.setMode);

  return (
    <View>
      <SectionLabel>Mode</SectionLabel>
      <View role="radiogroup" aria-label="Mode" className="flex-row gap-3">
        {modes.map((option) => {
          const selected = option.value === mode;
          return (
            <Pressable
              key={option.value}
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              accessibilityHint={option.description}
              onPress={() => setMode(option.value)}
              className={`flex-1 rounded-modeCard border-2 bg-surface px-4 py-3 ${selected ? 'border-accent' : 'border-surface'}`}
            >
              <Text className="font-body-semibold text-body text-text">{option.label}</Text>
              <Text
                className="mt-1 font-body-regular text-caption text-text-muted"
                style={{ lineHeight: fontSize.caption * 1.4 }}
              >
                {option.description}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
