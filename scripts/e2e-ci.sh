#!/usr/bin/env bash
# Runs in CI once the emulator is up: installs the release APK and runs every Maestro flow.
# On failure it also prints the end of Maestro's output as a GitHub error annotation, so the
# failing step can be read from the run's annotations.
set -uo pipefail

mkdir -p e2e-output
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1

maestro test .maestro --test-output-dir=e2e-output 2>&1 | tee e2e-output/maestro.log
status=$?

if [ "$status" -ne 0 ]; then
  summary=$(grep -vE '^\s*$' e2e-output/maestro.log | tail -n 40 | sed 's/%/%25/g' | awk '{printf "%s%%0A", $0}')
  echo "::error title=Maestro flows failed::${summary}"
fi
exit "$status"
