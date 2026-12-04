import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createPersistStorage } from '@/lib/storage';

type Settings = {
  /** "Share anonymous usage data" (PRD 5.7). On by default. Connected to PostHog in M5. */
  analyticsEnabled: boolean;
};

type SettingsActions = {
  setAnalyticsEnabled: (enabled: boolean) => void;
};

export type SettingsState = Settings & SettingsActions;

export const defaultSettings: Settings = { analyticsEnabled: true };

/** App settings. Saved on the phone. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setAnalyticsEnabled: (analyticsEnabled) => set({ analyticsEnabled }),
    }),
    {
      name: 'settings',
      version: 1,
      storage: createPersistStorage<Settings>(),
      partialize: ({ analyticsEnabled }) => ({ analyticsEnabled }),
    },
  ),
);
