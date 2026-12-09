# Impostor League

The sports impostor party game. Find the fake fan.

Impostor League is a pass-and-play party game for 3–15 friends in the same room, on one phone.
Everyone gets a secret football or basketball word, a player or a club, except the impostor.
Give one-word clues, talk it out, vote out loud, and reveal who was faking it.

> **Status:** in development. Coming to Google Play and the App Store.

## Features

- Two game modes
  - **Impostor:** the impostor knows their role and gets only a hint
  - **Different player:** the impostor gets a related word and doesn't know they're the impostor
- Football and basketball: players, clubs, or a mix
- 500+ well-known players, clubs and teams, each with hand-checked hints and decoys
- 3–15 players, 1–3 impostors
- Works fully offline, with no account and no sign-up
- Hold-to-reveal cards, smooth animations and haptics
- Remembers your group and settings

## Tech stack

- Expo, React Native, TypeScript (strict)
- Expo Router, Zustand, MMKV
- NativeWind (Tailwind CSS), styled only from the app's own theme tokens
- Reanimated, Gesture Handler, Lottie
- Jest, React Native Testing Library, Maestro
- PostHog (anonymous analytics), Sentry (crash reporting)
- GitHub Actions CI, EAS Build / Submit / Update

## Architecture

```
app/          Screens (UI only)
src/game/     Game engine: pure TypeScript, fully unit tested
src/data/     Word bank (JSON, shipped with the app)
src/store/    Zustand stores
src/components/, src/theme/, src/lib/
```

The game engine has no React, storage or network code. Randomness is passed in,
so every rule (impostor limits, fair shuffling, who starts, no repeated words)
is tested with fixed seeds.

## Getting started

Requires Node.js 24 (see `.nvmrc`).

The app uses native modules (MMKV, SVG and others), so it runs in a
development build, not in Expo Go. With an Android emulator running:

```bash
npm install
npm run android   # build and install the development build (only after native changes)
npx expo start    # start the dev server; the installed build connects to it
```

Rebuild with `npm run android` only after adding or updating a native
package. JavaScript changes load from the dev server.

## Scripts

| Command                  | What it does                                               |
| ------------------------ | ---------------------------------------------------------- |
| `npm run android`        | Build and install the Android development build            |
| `npm run check`          | Typecheck, lint, tests with coverage, word bank validation |
| `npm test`               | Unit and component tests                                   |
| `npm run test:coverage`  | Tests with coverage limits                                 |
| `npm run lint`           | ESLint and Prettier check                                  |
| `npm run format`         | Format all files with Prettier                             |
| `npm run e2e`            | Maestro end-to-end flows (Android emulator)                |
| `npm run validate:words` | Check the word bank (rules and pool sizes)                 |

## Testing

- Game engine: 100% test coverage
- Rest of the app: 85%+ coverage
- End-to-end flows for full rounds in both modes
- CI runs typecheck, lint, tests and word bank checks on every push
- Every push to `main` also builds a release APK and runs all Maestro flows on an Android emulator in CI

### End-to-end tests (Android)

The Maestro flows in `.maestro/` run against the app on an Android emulator.

1. Install Java 17 or newer, Android Studio with an emulator, and the
   [Maestro CLI](https://docs.maestro.dev):

   ```bash
   curl -fsSL "https://get.maestro.mobile.dev" | bash
   ```

2. Start the emulator, then build and install a release build of the app
   (the JavaScript is bundled in, so no dev server is needed):

   ```bash
   npx expo run:android --variant release
   ```

3. Run the flows:

   ```bash
   npm run e2e
   ```

   The flows run one at a time. Before each one the app's data is cleared,
   and the script waits until Android has fully closed the app, so every flow
   starts from a fresh install. Screenshots and reports are saved in
   `e2e-output/`.

In CI, the `E2E` workflow does the same on every push to `main` and can be
started by hand from the Actions tab. Its screenshots and reports are saved as
the `maestro-output` artifact.

The app follows the phone's Reduce motion setting: flips, spins and pops become
simple fades. The CI emulator runs with its animations off, so CI tests the
fades; a local `npm run e2e` with animations on tests the full motion.

### Motion and the celebration

Motion timings live in `src/theme/motion.ts`. The confetti on the result screen
is made by this project, not downloaded: `node scripts/make-celebration.mjs`
writes `assets/lottie/celebration.json` from the theme colours.

## Builds

Builds run on [EAS Build](https://docs.expo.dev/build/introduction/), with three profiles in `eas.json`:

| Profile       | What it builds                           |
| ------------- | ---------------------------------------- |
| `development` | Development build for testing on devices |
| `preview`     | Android APK and iOS build for testers    |
| `production`  | Store builds (Play AAB, App Store IPA)   |

Build numbers are managed by EAS and go up automatically for production builds.

## License

Copyright © 2026 Dimitrije Stasic. All rights reserved.
