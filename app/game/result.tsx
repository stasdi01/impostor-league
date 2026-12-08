import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { ImpostorAvatar } from '@/components/ImpostorAvatar';
import { Screen } from '@/components/Screen';
import { useRoundStore } from '@/store/roundStore';
import { motion } from '@/theme';

/** Result: after a short pause, who the impostor was and the word (PRD 5.6). */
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
            {round.impostors.map((name) => (
              <View key={name} className="items-center">
                <View className="mb-4 mt-5">
                  <ImpostorAvatar name={name} />
                </View>
                <Text
                  className="text-center font-heading-bold text-display text-text"
                  style={{ letterSpacing: -1 }}
                >
                  {name}
                </Text>
              </View>
            ))}
            <View className="my-8 w-16 bg-border" style={{ height: 1 }} />
            <Text className="font-body-regular text-body text-text-muted">The word was</Text>
            <Text className="mt-1 text-center font-heading-bold text-result-word text-text">
              {round.word.name}
            </Text>
          </>
        )}
      </View>
    </Screen>
  );
}
