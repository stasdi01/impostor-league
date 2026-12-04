import { Pressable, Text } from 'react-native';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** Primary: orange, the main action of a screen. Secondary: outlined. */
  variant?: 'primary' | 'secondary';
  /** Greys the button out and ignores presses, e.g. "Start game" with too few players. */
  disabled?: boolean;
  testID?: string;
};

const variants = {
  primary: { box: 'bg-accent', text: 'font-body-semibold text-on-accent' },
  secondary: { box: 'border border-border', text: 'font-body-medium text-text' },
} as const;

/** Full-width button from the design canvas, 58 points tall. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  testID,
}: ButtonProps) {
  const style = variants[variant];
  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      className={`h-button w-full items-center justify-center rounded-button active:opacity-80 ${style.box} ${disabled ? 'opacity-40' : ''}`}
    >
      <Text className={`text-button ${style.text}`}>{label}</Text>
    </Pressable>
  );
}
