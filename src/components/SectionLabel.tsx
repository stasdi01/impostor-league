import { Text } from 'react-native';

/** The small muted label above each Setup section, like "Sport" or "Mode". */
export function SectionLabel({ children }: { children: string }) {
  return <Text className="mb-3 mt-5 font-body-regular text-label text-text-muted">{children}</Text>;
}
