import { Text, View } from 'react-native';

import { fontSize } from '@/theme';

import { joinNames } from './roundLabels';

type Props = { word: string; decoy: string; impostors: readonly string[] };

function Box({ label, value, impostor }: { label: string; value: string; impostor: boolean }) {
  return (
    <View
      className={`flex-1 rounded-resultBox px-3 py-4 ${impostor ? 'bg-impostor' : 'bg-crew-card'}`}
    >
      <Text
        className={`font-body-regular text-label ${impostor ? 'text-on-impostor-label' : 'text-crew-card-label'}`}
      >
        {label}
      </Text>
      <Text
        className={`mt-1 font-heading-bold text-title-sm ${impostor ? 'text-on-impostor' : 'text-crew-card-text'}`}
        style={{ lineHeight: fontSize['title-sm'] * 1.15 }}
      >
        {value}
      </Text>
    </View>
  );
}

/** Different player mode result: the real word and the impostors' word side by side (PRD 5.6). */
export function ResultWords({ word, decoy, impostors }: Props) {
  return (
    <View className="mt-8 w-full flex-row gap-3">
      <Box label="Everyone had" value={word} impostor={false} />
      <Box label={`${joinNames(impostors)} had`} value={decoy} impostor />
    </View>
  );
}
