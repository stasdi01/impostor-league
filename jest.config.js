/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest/setup.ts'],
  moduleNameMapper: { '\\.css$': '<rootDir>/jest/styleMock.js' },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/dist/'],
  collectCoverageFrom: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}', '!**/*.d.ts'],
  coverageThreshold: {
    global: { lines: 85, branches: 85, functions: 85, statements: 85 },
    './src/game/': { lines: 100, branches: 100, functions: 100, statements: 100 },
  },
};
