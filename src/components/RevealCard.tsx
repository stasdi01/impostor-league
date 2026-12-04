import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { Card } from '@/game';
import { colors, fontSize } from '@/theme';

import { FingerprintIcon, MaskIcon } from './icons';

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

/**
 * Both sides stay mounted and only their visibility changes. Swapping the content under the
 * finger made Android drop the release after a long hold, so the card stayed revealed.
 */
function Side({ visible, children }: { visible: boolean; children: React.ReactNode }) {
  return (
    <View
      className="absolute inset-0"
      pointerEvents="none"
      aria-hidden={!visible}
      style={{ opacity: visible ? 1 : 0 }}
    >
      {children}
    </View>
  );
}

/**
 * The player's card: shows its hidden side, and the card itself only while it is pressed
 * and held (PRD 5.4). The flip animation comes in M4.
 */
export function RevealCard({ card, wordInfo, onReveal }: Props) {
  const [revealed, setRevealed] = useState(false);

  return (
    <Pressable
      role="button"
      aria-label="Press and hold to reveal your card"
      onPressIn={() => {
        setRevealed(true);
        onReveal();
      }}
      onPressOut={() => setRevealed(false)}
      style={{ height: cardHeight }}
    >
      <Side visible={!revealed}>
        <HiddenSide />
      </Side>
      <Side visible={revealed}>
        <RevealedSide card={card} wordInfo={wordInfo} />
      </Side>
    </Pressable>
  );
}
