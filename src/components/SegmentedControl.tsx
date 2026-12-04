import { Pressable, Text, View } from 'react-native';

/** Grows a 40-point option to a 44-point tap area inside the track's padding (PRD 6.5). */
const optionHitSlop = { top: 2, bottom: 2 };

export type SegmentOption<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  /** Read aloud as the name of the group, e.g. "Sport". */
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** A row of options where exactly one is picked, like Sport and Category on Setup. */
export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View
      role="radiogroup"
      aria-label={label}
      className="flex-row gap-1 rounded-segment bg-surface p-1"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            hitSlop={optionHitSlop}
            onPress={() => onChange(option.value)}
            className={`h-segment flex-1 items-center justify-center rounded-segmentItem ${selected ? 'bg-text' : ''}`}
          >
            <Text
              className={`text-body-sm ${selected ? 'font-body-semibold text-bg' : 'font-body-regular text-text-muted'}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
