/**
 * react-native-nitro-modules looks up its native module as soon as it is imported,
 * which fails in Jest. MMKV only needs it on a device: in tests react-native-mmkv
 * uses its own in-memory store, so the stub just has to load.
 */
jest.mock('react-native-nitro-modules', () => ({
  NitroModules: {
    createHybridObject: () => {
      throw new Error('Native Nitro modules are not available in Jest.');
    },
  },
}));
