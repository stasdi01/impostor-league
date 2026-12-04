import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { useRoundStore } from '@/store/roundStore';

/** The card screen. For now it only says whose turn it is; the card comes next. */
export default function CardsScreen() {
  const name = useRoundStore((state) => state.round?.cards[state.cardIndex]?.player);

  return (
    <Screen testID="cards-screen">
      <Text role="heading" className="font-heading-bold text-heading text-text">
        {name}&apos;s turn
      </Text>
    </Screen>
  );
}
