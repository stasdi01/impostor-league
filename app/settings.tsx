import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Pressable, Switch, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { BackIcon, ChevronIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { useSettingsStore } from '@/store/settingsStore';
import { colors } from '@/theme';

/** Height of a settings row: comfortably above the 44 pt touch target. */
const rowHeight = 56;

function Divider() {
  return <View className="mx-4 bg-border" style={{ height: 1 }} />;
}

/**
 * Settings (PRD 5.7): How to play, the anonymous usage data toggle and the app version.
 * Privacy policy and Send feedback come in M5.
 */
export default function SettingsScreen() {
  const router = useRouter();
  const analyticsEnabled = useSettingsStore((state) => state.analyticsEnabled);
  const setAnalyticsEnabled = useSettingsStore((state) => state.setAnalyticsEnabled);
  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen testID="settings-screen">
      <View className="-ml-2 mb-5 flex-row items-center gap-2">
        <IconButton label="Back" onPress={() => router.back()}>
          <BackIcon color={colors.text} size={22} />
        </IconButton>
        <Text role="heading" className="font-heading-bold text-title text-text">
          Settings
        </Text>
      </View>

      <View className="rounded-modeCard bg-surface">
        <Pressable
          role="button"
          onPress={() => router.push('/how-to-play')}
          className="flex-row items-center justify-between px-4 active:opacity-80"
          style={{ minHeight: rowHeight }}
        >
          <Text className="font-body-medium text-body text-text">How to play</Text>
          <ChevronIcon color={colors.textMuted} size={20} />
        </Pressable>
        <Divider />
        <View className="flex-row items-center gap-3 px-4 py-3" style={{ minHeight: rowHeight }}>
          <View className="flex-1">
            <Text className="font-body-medium text-body text-text">Share anonymous usage data</Text>
            <Text className="mt-1 font-body-regular text-label text-text-muted">
              Helps us see how the game is played. Player names are never sent.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Share anonymous usage data"
            value={analyticsEnabled}
            onValueChange={setAnalyticsEnabled}
            trackColor={{ false: colors.switchTrackOff, true: colors.accent }}
            thumbColor={colors.text}
          />
        </View>
      </View>

      {version !== '' && (
        <Text className="mt-6 text-center font-body-regular text-label text-text-muted">
          Version {version}
        </Text>
      )}
    </Screen>
  );
}
