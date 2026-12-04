import { Text, View } from 'react-native';

import type { SetupCategory, Sport } from '@/game';
import { useSetupStore } from '@/store/setupStore';

import { SegmentedControl, type SegmentOption } from './SegmentedControl';

const sportOptions: readonly SegmentOption<Sport>[] = [
  { value: 'football', label: 'Football' },
  { value: 'basketball', label: 'Basketball' },
];

/** In basketball the "Clubs" option is shown as "Teams"; the saved value stays `clubs` (PRD 4.1). */
function categoryOptions(sport: Sport): readonly SegmentOption<SetupCategory>[] {
  return [
    { value: 'players', label: 'Players' },
    { value: 'clubs', label: sport === 'basketball' ? 'Teams' : 'Clubs' },
    { value: 'mix', label: 'Mix' },
  ];
}

function SectionLabel({ children }: { children: string }) {
  return <Text className="mb-3 mt-5 font-body-regular text-label text-text-muted">{children}</Text>;
}

/** Setup: the Sport and Category segmented controls (PRD 5.2). */
export function SportCategorySection() {
  const sport = useSetupStore((state) => state.sport);
  const category = useSetupStore((state) => state.category);
  const setSport = useSetupStore((state) => state.setSport);
  const setCategory = useSetupStore((state) => state.setCategory);

  return (
    <View>
      <SectionLabel>Sport</SectionLabel>
      <SegmentedControl label="Sport" options={sportOptions} value={sport} onChange={setSport} />
      <SectionLabel>Category</SectionLabel>
      <SegmentedControl
        label="Category"
        options={categoryOptions(sport)}
        value={category}
        onChange={setCategory}
      />
    </View>
  );
}
