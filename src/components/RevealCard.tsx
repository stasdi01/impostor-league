import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { Card } from '@/game';
import { haptics } from '@/lib/haptics';
import { colors, fontSize, motion } from '@/theme';

import { FingerprintIcon, MaskIcon } from './icons';
import { useMotionPreference } from './useMotionPreference';

/** Card height from the design canvas. */
const cardHeight = 430;

type Props = {
  card: Card;
  /** Sport and kind of the word, shown under it: "Football · player". */
  wordInfo: string;
  /** Called each time the card is revealed (pressed down). */
  onReveal: () => void;
};

function HiddenSide() {
  return (
    <View className="flex-1 items-center justify-center rounded-card border border-border bg-surface">
      <FingerprintIcon color={colors.accent} size={52} />
      <Text className="mt-4 font-body-semibold text-title-sm text-text">Hold to reveal</Text>
      <Text className="mt-1 font-body-regular text-body-sm text-text-muted">
        Everyone else looks away
      </Text>
    </View>
  );
}

function WordSide({
  word,
  wordInfo,
  crewmate,
}: {
  word: string;
  wordInfo: string;
  crewmate: boolean;
}) {
  return (
    <View className="flex-1 items-center justify-center rounded-card bg-crew-card px-6">
      {crewmate && (
        <View className="mb-6 rounded-pill bg-crew-badge px-4 py-1">
          <Text className="font-body-semibold text-label text-on-crew-badge">Crewmate</Text>
        </View>
      )}
      <Text className="font-body-regular text-body-sm text-crew-card-label">Your word</Text>
      <Text
        className="mt-1 text-center font-heading-bold text-word text-crew-card-text"
        style={{ letterSpacing: -0.5 }}
      >
        {word}
      </Text>
      <Text className="mt-3 font-body-regular text-body-sm text-crew-card-label">{wordInfo}</Text>
    </View>
  );
}

function ImpostorSide({ hint }: { hint: string }) {
  return (
    <View className="flex-1 items-center justify-center rounded-card bg-impostor px-6">
      <MaskIcon color={colors.onImpostor} size={56} />
      <Text
        className="mt-4 text-center font-heading-bold text-role text-on-impostor"
        style={{ lineHeight: fontSize.role * 1.1 }}
      >
        You&apos;re the impostor
      </Text>
      <Text className="mt-6 font-body-regular text-body-sm text-on-impostor-label">Your hint</Text>
      <View className="mt-1 rounded-pill bg-impostor-hint-pill px-4 py-2">
        <Text className="font-body-semibold text-hint text-on-impostor">{hint}</Text>
      </View>
    </View>
  );
}

function RevealedSide({ card, wordInfo }: { card: Card; wordInfo: string }) {
  switch (card.type) {
    case 'crewmate':
      return <WordSide word={card.word} wordInfo={wordInfo} crewmate />;
    case 'word':
      return <WordSide word={card.word} wordInfo={wordInfo} crewmate={false} />;
    case 'impostor':
      return <ImpostorSide hint={card.hint} />;
  }
}

/** Depth of the 3D flip: lower is stronger. */
const perspective = 1000;

/**
 * One side of the card. Both sides stay mounted and only their styles change: swapping the
 * content under the finger made Android drop the release after a long hold, so the card stayed
 * revealed. `visible` drives what screen readers (and the tests) see; the animation follows it.
 */
function Side({
  visible,
  animatedStyle,
  children,
}: {
  visible: boolean;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  children: React.ReactNode;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden={!visible}
      style={[
        {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backfaceVisibility: 'hidden',
        },
        animatedStyle,
      ]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * The flip: 0 is the hidden side, 1 the revealed side. Full motion turns the card around its
 * vertical axis, overshooting slightly on the way open (PRD 6.3); each side shows only while it
 * faces the front, so the word is never mirrored. Reduce motion cross-fades instead.
 */
function useFlip(revealed: boolean) {
  const motionPreference = useMotionPreference();
  const progress = useSharedValue(0);
  const fullMotion = motionPreference === 'full';

  useEffect(() => {
    if (!fullMotion) {
      progress.set(
        withTiming(revealed ? 1 : 0, { duration: motion.fade, reduceMotion: ReduceMotion.Never }),
      );
      return;
    }
    progress.set(
      revealed
        ? withTiming(1, {
            duration: motion.cardReveal,
            easing: Easing.bezier(...motion.overshootBezier),
            reduceMotion: ReduceMotion.Never,
          })
        : withTiming(0, {
            duration: motion.cardHide,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.Never,
          }),
    );
  }, [revealed, fullMotion, progress]);

  const hiddenStyle = useAnimatedStyle(() => {
    const value = progress.get();
    if (!fullMotion) {
      return { opacity: 1 - value };
    }
    return {
      opacity: value < 0.5 ? 1 : 0,
      transform: [{ perspective }, { rotateY: `${value * 180}deg` }],
    };
  });

  const revealedStyle = useAnimatedStyle(() => {
    const value = progress.get();
    if (!fullMotion) {
      return { opacity: value };
    }
    return {
      opacity: value >= 0.5 ? 1 : 0,
      transform: [{ perspective }, { rotateY: `${value * 180 - 180}deg` }],
    };
  });

  return { hiddenStyle, revealedStyle };
}

/**
 * The player's card: shows its hidden side, and the card itself only while it is pressed
 * and held (PRD 5.4), with a flip (PRD 6.3) and a light haptic when it opens (PRD 6.4).
 */
export function RevealCard({ card, wordInfo, onReveal }: Props) {
  const [revealed, setRevealed] = useState(false);
  const { hiddenStyle, revealedStyle } = useFlip(revealed);

  return (
    <Pressable
      role="button"
      aria-label="Press and hold to reveal your card"
      onPressIn={() => {
        setRevealed(true);
        haptics.cardFlip();
        onReveal();
      }}
      onPressOut={() => setRevealed(false)}
      style={{ height: cardHeight }}
    >
      <Side visible={!revealed} animatedStyle={hiddenStyle}>
        <HiddenSide />
      </Side>
      <Side visible={revealed} animatedStyle={revealedStyle}>
        <RevealedSide card={card} wordInfo={wordInfo} />
      </Side>
    </Pressable>
  );
}
