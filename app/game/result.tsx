import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { ResultActions } from '@/components/ResultActions';
import { ResultImpostors } from '@/components/ResultImpostors';
import { ResultWords } from '@/components/ResultWords';
import { Screen } from '@/components/Screen';
import { useRoundStore } from '@/store/roundStore';
import { motion } from '@/theme';

/** Result: after a short pause, who the impostor was and the word, then play again (PRD 5.6). */
export default function ResultScreen() {
  const round = useRoundStore((state) => state.round);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), motion.resultPause);
    return () => clearTimeout(timer);
  }, []);

  if (!round) {
    return <Redirect href="/setup" />;
  }

  const several = round.impostors.length > 1;

  return (
    <Screen testID="result-screen">
      <View className="flex-1 items-center justify-center">
        <Text role="heading" className="font-body-regular text-body text-text-muted">
          {several ? 'The impostors were' : 'The impostor was'}
          {revealed ? '' : '…'}
        </Text>
        {revealed && (
          <>
            <ResultImpostors names={round.impostors} />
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
          </>
        )}
      </View>
      <ResultActions />
    </Screen>
  );
}
