import 'react-native-reanimated';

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

/** Safe-area insets of zero in tests (the library's own Jest mock). */
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

/**
 * Reanimated (and react-native-worklets under it) need a device. Tests use a small stand-in in
 * which animations jump to their end value (jest/reanimatedMock.js). It is loaded right away:
 * Jest keeps the first loaded mock, so the mock expo-router's test helpers register later (which
 * fails to load here and falls back to an empty module) is never used.
 */
jest.mock('react-native-reanimated', () => jest.requireActual('./reanimatedMock'));

/** Lottie draws natively; in tests the animation is a plain view with the same props. */
jest.mock('lottie-react-native', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { __esModule: true, default: View };
});
