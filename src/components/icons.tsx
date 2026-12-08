import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Icons from the design canvas, drawn on a 24×24 grid. They are decorative:
 * the button around an icon carries the accessibility label.
 */
type IconProps = {
  color: string;
  size?: number;
  testID?: string;
};

function Icon({
  color,
  size = 24,
  strokeWidth,
  testID,
  children,
}: IconProps & { strokeWidth: number; children: React.ReactNode }) {
  return (
    <Svg
      testID={testID}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </Svg>
  );
}

/** Home: the settings button. */
export function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={2}>
      <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <Circle cx={16} cy={7} r={2} />
      <Circle cx={10} cy={17} r={2} />
    </Icon>
  );
}

/** Home: the ball in the logo tile. */
export function BallIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={1.8}>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 8.2l3.2 2.3-1.2 3.8h-4l-1.2-3.8z" />
      <Path d="M12 3v5.2M15.2 10.5l5-1.6M14 14.3l3 4.2M10 14.3l-3 4.2M8.8 10.5l-5-1.6" />
    </Icon>
  );
}

/** Setup: back to Home. */
export function BackIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={2}>
      <Path d="M15 6l-6 6 6 6" />
    </Icon>
  );
}

/** Settings: a row that opens another screen. */
export function ChevronIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={2}>
      <Path d="M9 6l6 6-6 6" />
    </Icon>
  );
}

/** How to play and the card screen: close. */
export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={2}>
      <Path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  );
}

/** Card, hidden side: "Hold to reveal". */
export function FingerprintIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={1.6}>
      <Path d="M12 11v4M8.5 9.5a3.5 3.5 0 0 1 7 0V14a3.5 3.5 0 0 1-1 2.5M8.5 13v1a6 6 0 0 0 1 3.3M5.5 12V9.5a6.5 6.5 0 0 1 12.2-3.1M18.5 10v4a8 8 0 0 1-.6 3" />
    </Icon>
  );
}

/** Impostor card: the mask. */
export function MaskIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={1.6}>
      <Path d="M3 9.5C3 8 4.5 7 7 7h10c2.5 0 4 1 4 2.5 0 4-2.8 6.5-5.2 6.5-1.6 0-2.4-1.6-3.8-1.6s-2.2 1.6-3.8 1.6C5.8 16 3 13.5 3 9.5z" />
      <Circle cx={8.5} cy={10.5} r={1.6} />
      <Circle cx={15.5} cy={10.5} r={1.6} />
    </Icon>
  );
}

/** Setup: fewer impostors (the canvas draws it as a "−" character). */
export function MinusIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={2}>
      <Path d="M5 12h14" />
    </Icon>
  );
}

/** Setup: more impostors (the canvas draws it as a "+" character). */
export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props} strokeWidth={2}>
      <Path d="M12 5v14M5 12h14" />
    </Icon>
  );
}
