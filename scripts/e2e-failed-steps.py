"""Explains every failed Maestro flow (used by e2e-ci.sh): the steps up to the step that failed,
with how long each took, the texts on screen when it failed, and the device log lines that tell
whether the app crashed, froze or was started at all.
"""

import json
import pathlib
import re
import sys

STEPS_TO_SHOW = 12
LOG_LINES_TO_SHOW = 20
TEXTS_TO_SHOW = 40
APP = "com.stasdi.impostorleague"
LOG_PATTERN = re.compile(
    rf"FATAL EXCEPTION|AndroidRuntime|ANR in|ReactNativeJS|Displayed {APP}|"
    rf"(Start proc|has died|Killing|Force stopping|crash).*{APP}|{APP}.*(died|crash)"
)


def describe(command: dict) -> str:
    name, args = next(iter(command.items()))
    details = {k: v for k, v in args.items() if k not in ("optional", "label")} if isinstance(args, dict) else args
    return f"{name} {json.dumps(details, ensure_ascii=False)[:120]}"


def screen_texts(flow_dir: pathlib.Path) -> list[str]:
    """Texts in the screen hierarchy Maestro saved when the step failed."""
    texts: list[str] = []

    def walk(node: dict) -> None:
        attributes = node.get("attributes", {})
        for key in ("text", "accessibilityText", "resource-id"):
            value = attributes.get(key)
            if value:
                texts.append(f"{key}={value}")
        for child in node.get("children", []):
            walk(child)

    for path in sorted(flow_dir.glob("screen-hierarchy/*.json")):
        walk(json.loads(path.read_text()))
    return texts[:TEXTS_TO_SHOW]


def log_lines(flow_dir: pathlib.Path) -> list[str]:
    path = flow_dir / "logs" / "device-logcat.txt"
    if not path.exists():
        return []
    lines = path.read_text(errors="replace").splitlines()
    return [line[:200] for line in lines if LOG_PATTERN.search(line)][-LOG_LINES_TO_SHOW:]


for path in sorted(pathlib.Path(sys.argv[1]).rglob("commands*.json")):
    steps = json.loads(path.read_text())
    failed = [i for i, step in enumerate(steps) if step["metadata"].get("status") == "FAILED"]
    if not failed:
        continue
    # A failed subflow is listed before the step inside it that failed: show up to the deepest one.
    last = max(failed, key=lambda i: (steps[i]["metadata"].get("depth", 0), i))
    print(f"Steps of {path.parent.name} up to the failure:")
    for step in steps[max(0, last + 1 - STEPS_TO_SHOW) : last + 1]:
        meta = step["metadata"]
        indent = "  " * meta.get("depth", 0)
        duration = meta.get("duration")
        took = f" ({duration} ms)" if duration is not None else ""
        line = f"  {indent}{meta.get('status')}{took}: {describe(step['command'])}"
        error = meta.get("error", {})
        if isinstance(error, dict) and error.get("message"):
            line += f" -> {error['message']}"
        print(line)
    texts = screen_texts(path.parent)
    print(f"Screen when it failed: {', '.join(texts) if texts else 'nothing (no app window or no hierarchy saved)'}")
    logs = log_lines(path.parent)
    print("Device log (crashes, freezes, app start):")
    print("\n".join(f"  {line}" for line in logs) if logs else "  nothing matching")
