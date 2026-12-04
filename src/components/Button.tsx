import { Pressable, Text } from 'react-native';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** Primary: orange, the main action of a screen. Secondary: outlined. */
  variant?: 'primary' | 'secondary';
  testID?: string;
};

const variants = {
  primary: { box: 'bg-accent', text: 'font-body-semibold text-on-accent' },
  secondary: { box: 'border border-border', text: 'font-body-medium text-text' },
} as const;

/** Full-width button from the design canvas, 58 points tall. */
export function Button({ label, onPress, variant = 'primary', testID }: ButtonProps) {
  const style = variants[variant];
  return (
    <Pressable
      role="button"
      onPress={onPress}
      testID={testID}
      className={`h-button w-full items-center justify-center rounded-button active:opacity-80 ${style.box}`}
    >
      <Text className={`text-button ${style.text}`}>{label}</Text>
    </Pressable>
  );
}
