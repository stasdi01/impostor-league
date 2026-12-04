import { mmkvStorage } from '@/lib/storage';

import { defaultSettings, useSettingsStore } from './settingsStore';

const store = () => useSettingsStore.getState();

beforeEach(() => {
  useSettingsStore.setState(defaultSettings);
  mmkvStorage.removeItem('settings');
});

describe('settingsStore', () => {
  it('shares anonymous usage data by default', () => {
    expect(store().analyticsEnabled).toBe(true);
  });

  it('turns usage data sharing off and on', () => {
    store().setAnalyticsEnabled(false);
    expect(store().analyticsEnabled).toBe(false);

    store().setAnalyticsEnabled(true);
    expect(store().analyticsEnabled).toBe(true);
  });

  it('keeps the choice after an app restart', async () => {
    store().setAnalyticsEnabled(false);
    const saved = mmkvStorage.getItem('settings') as string;
    // Simulate an app restart: in-memory state is gone, the saved data is still on the phone.
    useSettingsStore.setState(defaultSettings);
    mmkvStorage.setItem('settings', saved);

    await useSettingsStore.persist.rehydrate();

    expect(store().analyticsEnabled).toBe(false);
  });
});
