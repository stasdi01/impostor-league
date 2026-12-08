"""Prints how long the app took to show its first screen in each Maestro flow (used by e2e-ci.sh).

The time is the launchApp step (it clears the app's data and starts it) plus the wait for the
first screen that follows it in the launch subflow.
"""

import json
import pathlib
import sys

FIRST_SCREEN = "New game|Development Build"


def first_screen_wait(step: dict) -> bool:
    condition = step["command"].get("assertConditionCommand", {}).get("condition", {})
    return condition.get("visible", {}).get("textRegex") == FIRST_SCREEN


times = []
for path in sorted(pathlib.Path(sys.argv[1]).rglob("commands*.json")):
    steps = json.loads(path.read_text())
    launch = next((i for i, step in enumerate(steps) if "launchAppCommand" in step["command"]), None)
    if launch is None:
        continue
    wait = next((step for step in steps[launch + 1 :] if first_screen_wait(step)), None)
    if wait is None or wait["metadata"].get("status") != "COMPLETED":
        times.append(f"{path.parent.name} no first screen")
        continue
    total = steps[launch]["metadata"]["duration"] + wait["metadata"]["duration"]
    times.append(f"{path.parent.name} {total / 1000:.1f} s")

print(", ".join(times) if times else "no launches found")
