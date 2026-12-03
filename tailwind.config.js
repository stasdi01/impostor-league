// Tailwind loads this file with jiti, so it can require the TypeScript theme tokens.
const { tailwindTheme } = require('./src/theme/tailwind');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: tailwindTheme,
  plugins: [],
};
