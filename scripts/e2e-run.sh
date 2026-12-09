#!/usr/bin/env bash
# Runs the Maestro flows one at a time, resetting the app before each one (used by `npm run e2e`
# and by CI). Extra arguments go to Maestro, e.g. `-e RELEASE_BUILD=true`.
#
# Before each flow the app's data is cleared, then the script waits until Android no longer lists a
# task or activity for the app. Clearing inside Maestro (clearState) and launching right after
# could race with Android removing the app's old task, which then killed the newly started app.
set -uo pipefail

APP=com.stasdi.impostorleague
OUTPUT=e2e-output
RESET_TIMEOUT=30

# A recent task or a screen (ActivityRecord) of the app. Other mentions, such as an exiting window
# that held the keep-awake lock, are not tasks and do not count.
app_listed() {
  adb shell dumpsys activity recents | grep -qE "Recent #[0-9]+: Task\{.*:${APP}" ||
    adb shell dumpsys activity activities | grep -qE "ActivityRecord\{[^}]* ${APP}/"
}

reset_app() {
  adb shell am force-stop "$APP"
  adb shell pm clear "$APP" > /dev/null
  waited=0
  while app_listed; do
    if [ "$waited" -ge "$RESET_TIMEOUT" ]; then
      echo "::warning title=App reset::Android still lists the app ${RESET_TIMEOUT} s after clearing it"
      return
    fi
    sleep 1
    waited=$((waited + 1))
  done
}

mkdir -p "$OUTPUT"
failed=()
flows=()
for flow in .maestro/*.yaml; do
  [ "$(basename "$flow")" = config.yaml ] || flows+=("$flow")
done

for flow in "${flows[@]}"; do
  name=$(basename "$flow" .yaml)
  reset_app
  start=$SECONDS
  if maestro test "$flow" -e APP_RESET=done "$@" --test-output-dir="$OUTPUT" > "$OUTPUT/$name.log" 2>&1; then
    echo "[Passed] $name ($((SECONDS - start))s, reset waited ${waited}s)"
  else
    echo "[Failed] $name ($((SECONDS - start))s, reset waited ${waited}s) $(grep -m1 -E 'Assertion|not found|Error' "$OUTPUT/$name.log")"
    failed+=("$name")
  fi
done

echo "${#failed[@]}/${#flows[@]} flows failed"
[ "${#failed[@]}" -eq 0 ]
