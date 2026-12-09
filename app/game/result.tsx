import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';

import { Celebration } from '@/components/Celebration';
import { ResultActions } from '@/components/ResultActions';
import { ResultImpostors } from '@/components/ResultImpostors';
import { ResultWords } from '@/components/ResultWords';
import { Screen } from '@/components/Screen';
import { type MotionPreference, useMotionPreference } from '@/components/useMotionPreference';
import { haptics } from '@/lib/haptics';
import { useRoundStore } from '@/store/roundStore';
import { motion } from '@/theme';

/** Reanimated views take plain styles, not NativeWind classes. */
const fullWidthCentered = { width: '100%', alignItems: 'center' } as const;

/**
 * After the pause the impostors scale in with a small overshoot and the words fade in just after
 * (PRD 6.3); with Reduce motion both fade. Both always run: left to follow the system setting,
 * Reanimated keeps entering views invisible when Reduce motion is on.
 */
function revealAnimations(motionPreference: MotionPreference) {
  if (motionPreference === 'full') {
    return {
      impostorsIn: ZoomIn.duration(motion.resultScaleIn)
        .easing(Easing.bezier(...motion.overshootBezier))
        .reduceMotion(ReduceMotion.Never),
      wordsIn: FadeIn.duration(motion.fade)
        .delay(motion.resultScaleIn)
        .reduceMotion(ReduceMotion.Never),
    };
  }
  const fade = FadeIn.duration(motion.fade).reduceMotion(ReduceMotion.Never);
  return { impostorsIn: fade, wordsIn: fade };
}

/** Result: after a short pause, who the impostor was and the word, then play again (PRD 5.6). */
export default function ResultScreen() {
  const round = useRoundStore((state) => state.round);
  const [revealed, setRevealed] = useState(false);
  const motionPreference = useMotionPreference();
  const { impostorsIn, wordsIn } = revealAnimations(motionPreference);

  useEffect(() => {
    const timer = setTimeout(() => {
      setRevealed(true);
      haptics.impostorRevealed();
    }, motion.resultPause);
    return () => clearTimeout(timer);
  }, []);

  if (!round) {
    return <Redirect href="/setup" />;
  }

  const several = round.impostors.length > 1;

  return (
    <Screen testID="result-screen">
      {/* Behind the content: the confetti comes out from behind the avatar. */}
      {revealed && motionPreference === 'full' && <Celebration />}
      <View className="flex-1 items-center justify-center">
        <Text role="heading" className="font-body-regular text-body text-text-muted">
          {several ? 'The impostors were' : 'The impostor was'}
          {revealed ? '' : '…'}
        </Text>
        {revealed && (
          <>
            <Animated.View entering={impostorsIn} style={fullWidthCentered}>
              <ResultImpostors names={round.impostors} />
            </Animated.View>
            <Animated.View entering={wordsIn} style={fullWidthCentered}>
              {round.decoy ? (
                <ResultWords
                  word={round.word.name}
                  decoy={round.decoy.name}
                  impostors={round.impostors}
                />
              ) : (
                <>
                  <View className="my-8 w-16 bg-border" style={{ height: 1 }} />
                  <Text className="font-body-regular text-body text-text-muted">The word was</Text>
                  <Text className="mt-1 text-center font-heading-bold text-result-word text-text">
                    {round.word.name}
                  </Text>
                </>
              )}
            </Animated.View>
          </>
        )}
      </View>
      <ResultActions />
    </Screen>
  );
}
