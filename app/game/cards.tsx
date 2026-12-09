import { Redirect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { CloseIcon } from '@/components/icons';
import { RevealCard } from '@/components/RevealCard';
import { modeLabel, wordInfo } from '@/components/roundLabels';
import { Screen } from '@/components/Screen';
import { useLeaveRound } from '@/components/useLeaveRound';
import { useRoundStore } from '@/store/roundStore';
import { colors, motion } from '@/theme';

/** One player's turn: hold the card to see it, then pass the phone (PRD 5.4). */
export default function CardsScreen() {
  const router = useRouter();
  const round = useRoundStore((state) => state.round);
  const cardIndex = useRoundStore((state) => state.cardIndex);
  const revealedOnce = useRoundStore((state) => state.revealedOnce);
  const markRevealed = useRoundStore((state) => state.markRevealed);
  const nextCard = useRoundStore((state) => state.nextCard);
  const leave = useLeaveRound();

  const card = round?.cards[cardIndex];
  if (!round || !card) {
    // No round is running, e.g. after the app was restarted: go back to Setup.
    return <Redirect href="/setup" />;
  }

  const done = () => {
    if (!nextCard()) {
      router.replace('/game/starter');
    }
  };

  return (
    <Screen testID="cards-screen">
      <View className="-ml-2 flex-row">
        <IconButton label="Leave this round" onPress={leave}>
          <CloseIcon color={colors.text} size={22} />
        </IconButton>
      </View>
      <Text className="-mt-4 text-center font-body-regular text-label text-text-muted">
        {modeLabel(round.mode)} · player {cardIndex + 1} of {round.cards.length}
      </Text>
      <Text
        role="heading"
        className="mb-8 mt-1 text-center font-heading-bold text-heading text-text"
      >
        {card.player}&apos;s turn
      </Text>
      <RevealCard
        key={cardIndex}
        card={card}
        wordInfo={wordInfo(round.word)}
        onReveal={markRevealed}
      />
      <Text className="mt-4 text-center font-body-regular text-label text-text-muted">
        {round.mode === 'impostor'
          ? 'Let go to hide it again'
          : 'Every card looks the same in this mode'}
      </Text>
      <View className="flex-1" />
      {revealedOnce && (
        // Fades in after the first reveal (PRD 5.4, 6.3). A fade is fine with Reduce motion too, and
        // it must always run: left to follow the system setting, Reanimated kept the button
        // invisible when Reduce motion was on.
        <Animated.View
          entering={FadeIn.duration(motion.doneButtonFadeIn).reduceMotion(ReduceMotion.Never)}
        >
          <Button label="Done, pass the phone" variant="secondary" onPress={done} />
        </Animated.View>
      )}
    </Screen>
  );
}
