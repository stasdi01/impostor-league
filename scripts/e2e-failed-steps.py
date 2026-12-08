"""Prints the steps up to the first failed one, with how long each took, for every failed Maestro
flow (used by e2e-ci.sh)."""

import json
import pathlib
import sys

STEPS_TO_SHOW = 12


def describe(command: dict) -> str:
    name, args = next(iter(command.items()))
    details = {k: v for k, v in args.items() if k not in ("optional", "label")} if isinstance(args, dict) else args
    return f"{name} {json.dumps(details, ensure_ascii=False)[:160]}"


for path in sorted(pathlib.Path(sys.argv[1]).rglob("commands*.json")):
    steps = json.loads(path.read_text())
    failed = [i for i, step in enumerate(steps) if step["metadata"].get("status") == "FAILED"]
    if not failed:
        continue
    print(f"Steps of {path.parent.name} up to the failure:")
    for step in steps[max(0, failed[0] + 1 - STEPS_TO_SHOW) : failed[0] + 1]:
        meta = step["metadata"]
        duration = meta.get("duration")
        took = f" ({duration} ms)" if duration is not None else ""
        line = f"  {meta.get('status')}{took}: {describe(step['command'])}"
        error = meta.get("error", {})
        if isinstance(error, dict) and error.get("message"):
            line += f" -> {error['message']}"
        print(line)
