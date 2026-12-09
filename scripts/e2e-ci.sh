#!/usr/bin/env bash
# Runs in CI once the emulator is up: installs the release APK and runs every Maestro flow.
# On failure it also prints a short report as a GitHub error annotation (the end of Maestro's
# output, the last steps of each failed flow and the texts on screen), so a failure can be read
# from the run's annotations.
set -uo pipefail

shell() { adb shell "$@" | tr -d '\r'; }

# The emulator runner already waits for the boot flag. Also wait until the boot animation is
# gone and the package manager answers, then until the system has calmed down: right after
# boot, Android is still busy and a slow launcher can stop responding and cover the app.
wait_until_idle() {
  adb wait-for-device
  until [ "$(shell getprop sys.boot_completed)" = 1 ]; do sleep 2; done
  while [ "$(shell getprop init.svc.bootanim)" = running ]; do sleep 2; done
  until adb shell pm path android > /dev/null 2>&1; do sleep 2; done

  # 1-minute load average below 1.5, for at most 5 minutes. Every reading goes into the
  # annotation ("seconds waited: load"), so a slow or odd start can be read afterwards.
  local start=$SECONDS waited load readings=""
  while :; do
    load=$(shell cat /proc/loadavg | awk '{ print $1 }')
    waited=$((SECONDS - start))
    readings="${readings} ${waited}s:${load:-none}"
    awk -v reading="$load" 'BEGIN { exit !(reading != "" && reading + 0 < 1.5) }' && break
    [ "$waited" -ge 300 ] && break
    sleep 5
  done
  echo "::notice title=Emulator ready::load average ${load:-none} after ${waited} s. Readings:${readings}"

  # The app follows Reduce motion, which Android reads from the transition animation scale. With
  # the emulator's animations off (0) the flows test the "fade" path; the full motion path is
  # tested locally with `npm run e2e`.
  local scales
  scales=$(for key in transition_animation_scale animator_duration_scale window_animation_scale; do
    printf '%s=%s ' "$key" "$(shell settings get global "$key")"
  done)
  echo "::notice title=Animation scales::${scales}(0 = Reduce motion on: the app uses fades)"

  # Close anything the system left open, then start from the home screen.
  adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null
  adb shell input keyevent KEYCODE_HOME
}

wait_until_idle
mkdir -p e2e-output
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1

bash scripts/e2e-run.sh -e RELEASE_BUILD=true 2>&1 | tee e2e-output/maestro.log
status=$?

echo "::notice title=App launch to first screen::$(python3 scripts/e2e-launch-times.py e2e-output)"

# The Maestro launch subflow taps "Wait" on an "isn't responding" popup; say so when it did.
popups=$(find e2e-output -name 'anr-popup*.png' | wc -l | tr -d ' ')
if [ "$popups" -gt 0 ]; then
  echo "::warning title=System popup dismissed::Maestro tapped Wait on an \"isn't responding\" popup in ${popups} flow(s)"
fi

if [ "$status" -ne 0 ]; then
  {
    grep -vE '^\s*$' e2e-output/maestro.log | tail -n 10
    python3 scripts/e2e-failed-steps.py e2e-output
    echo "Texts on screen now:"
    adb exec-out uiautomator dump /dev/tty 2>/dev/null | grep -oE 'text="[^"]+"' | head -n 30
  } > e2e-output/failure.txt
  # The annotation can be cut short, so the whole report also goes to the job log and the run's
  # summary page.
  echo "::group::Maestro failure report"
  cat e2e-output/failure.txt
  echo "::endgroup::"
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
    { echo '## Maestro failure report'; echo '```'; cat e2e-output/failure.txt; echo '```'; } >> "$GITHUB_STEP_SUMMARY"
  fi
  summary=$(sed 's/%/%25/g' e2e-output/failure.txt | awk '{printf "%s%%0A", $0}')
  echo "::error title=Maestro flows failed::${summary}"
fi
exit "$status"
