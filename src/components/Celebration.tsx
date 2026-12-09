import LottieView from 'lottie-react-native';
import { StyleSheet, View } from 'react-native';

import celebration from '../../assets/lottie/celebration.json';

/**
 * A short confetti burst over the result, played once (PRD 6.3). Made by
 * scripts/make-celebration.mjs from the theme colours. It never catches taps, screen readers
 * skip it, and it is not shown with Reduce motion.
 */
export function Celebration() {
  return (
    <View
      pointerEvents="none"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
      testID="celebration"
    >
      <LottieView
        source={celebration}
        autoPlay
        loop={false}
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
