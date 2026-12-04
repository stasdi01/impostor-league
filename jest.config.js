/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest/setup.ts'],
  // User Event presses wait at least 130 ms each with real timers; fake timers skip the waiting.
  fakeTimers: { enableGlobally: true },
  // The first test in a file also loads and transforms its components. With CI's cold cache
  // and slower machines that alone can pass 5 s, so tests get 15 s.
  testTimeout: 15000,
  moduleNameMapper: { '\\.css$': '<rootDir>/jest/styleMock.js' },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/dist/'],
  collectCoverageFrom: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}', '!**/*.d.ts'],
  coverageThreshold: {
    global: { lines: 85, branches: 85, functions: 85, statements: 85 },
    './src/game/': { lines: 100, branches: 100, functions: 100, statements: 100 },
  },
};
