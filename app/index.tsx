import { Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View testID="home-screen" className="flex-1 items-center justify-center bg-bg px-6">
      <Text className="text-center font-heading-bold text-display text-text">Impostor League</Text>
      <Text className="mt-3 font-body-regular text-body-lg text-text-muted">Find the fake fan</Text>
    </View>
  );
}
