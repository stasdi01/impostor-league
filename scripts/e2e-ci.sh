#!/usr/bin/env bash
# Runs in CI once the emulator is up: installs the release APK and runs every Maestro flow.
# On failure it also prints a short report as a GitHub error annotation (the end of Maestro's
# output, the last steps of each failed flow and the texts on screen), so a failure can be read
# from the run's annotations.
set -uo pipefail

mkdir -p e2e-output
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1

maestro test .maestro --test-output-dir=e2e-output 2>&1 | tee e2e-output/maestro.log
status=$?

if [ "$status" -ne 0 ]; then
  {
    grep -vE '^\s*$' e2e-output/maestro.log | tail -n 10
    python3 scripts/e2e-failed-steps.py e2e-output
    echo "Texts on screen now:"
    adb exec-out uiautomator dump /dev/tty 2>/dev/null | grep -oE 'text="[^"]+"' | head -n 30
  } > e2e-output/failure.txt
  summary=$(sed 's/%/%25/g' e2e-output/failure.txt | awk '{printf "%s%%0A", $0}')
  echo "::error title=Maestro flows failed::${summary}"
fi
exit "$status"
