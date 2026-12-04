import { Pressable, Text, View } from 'react-native';

import { colors, touchTarget } from '@/theme';

import { MinusIcon, PlusIcon } from './icons';

type Props = {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Labels for the two buttons, e.g. "Fewer impostors" and "More impostors". */
  decreaseLabel: string;
  increaseLabel: string;
};

function StepButton({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      className={`items-center justify-center rounded-pill border border-border active:opacity-80 ${disabled ? 'opacity-40' : ''}`}
      style={{ width: touchTarget, height: touchTarget }}
    >
      {children}
    </Pressable>
  );
}

/** A number with round − and + buttons, kept between min and max. */
export function Stepper({ value, min, max, onChange, decreaseLabel, increaseLabel }: Props) {
  return (
    <View className="flex-row items-center gap-4">
      <StepButton label={decreaseLabel} disabled={value <= min} onPress={() => onChange(value - 1)}>
        <MinusIcon color={colors.text} size={20} />
      </StepButton>
      <Text className="w-5 text-center font-heading-bold text-title text-text">{value}</Text>
      <StepButton label={increaseLabel} disabled={value >= max} onPress={() => onChange(value + 1)}>
        <PlusIcon color={colors.text} size={20} />
      </StepButton>
    </View>
  );
}
