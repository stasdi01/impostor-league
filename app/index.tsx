import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/theme';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Impostor League</Text>
      <Text style={styles.subtitle}>Find the fake fan</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.heading.bold, fontSize: 32 },
  subtitle: { fontFamily: fonts.body.regular, fontSize: 16 },
});
