/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: { '\\.css$': '<rootDir>/jest/styleMock.js' },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/dist/'],
  collectCoverageFrom: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}', '!**/*.d.ts'],
  coverageThreshold: {
    global: { lines: 85, branches: 85, functions: 85, statements: 85 },
  },
};
