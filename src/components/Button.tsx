import { Pressable, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { motion } from '@/theme';

import { useMotionPreference } from './useMotionPreference';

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

/**
 * Full-width button from the design canvas, 58 points tall. It scales down slightly while pressed
 * (not with Reduce motion), and a primary button gives a light haptic (PRD 6.3, 6.4).
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  testID,
}: ButtonProps) {
  const style = variants[variant];
  const motionPreference = useMotionPreference();
  const scale = useSharedValue(1);
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const scaleTo = (value: number) => {
    if (motionPreference === 'full') {
      scale.set(withTiming(value, { duration: motion.pressDuration }));
    }
  };

  const press = () => {
    if (variant === 'primary') {
      haptics.primaryButton();
    }
    onPress();
  };

  return (
    <Animated.View style={[{ alignSelf: 'stretch' }, scaleStyle]}>
      <Pressable
        role="button"
        aria-disabled={disabled}
        disabled={disabled}
        onPressIn={() => scaleTo(motion.pressScale)}
        onPressOut={() => scaleTo(1)}
        onPress={press}
        testID={testID}
        className={`h-button w-full items-center justify-center rounded-button active:opacity-80 ${style.box} ${disabled ? 'opacity-40' : ''}`}
      >
        <Text className={`text-button ${style.text}`}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
