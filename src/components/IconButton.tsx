import { Pressable } from 'react-native';

import { touchTarget } from '@/theme';

type IconButtonProps = {
  /** What the button does, for screen readers: "Settings", "Back", "Close". */
  label: string;
  onPress: () => void;
  children: React.ReactNode;
  /** Draws a round outline, like the settings button on Home. */
  outlined?: boolean;
  testID?: string;
};

/** A 44×44 button with only an icon (PRD 6.5). */
export function IconButton({
  label,
  onPress,
  children,
  outlined = false,
  testID,
}: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      testID={testID}
      className={`items-center justify-center rounded-pill active:opacity-80 ${outlined ? 'border border-border' : ''}`}
      style={{ width: touchTarget, height: touchTarget }}
    >
      {children}
    </Pressable>
  );
}
