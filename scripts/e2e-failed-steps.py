"""Explains every failed Maestro flow (used by e2e-ci.sh): the steps up to the step that failed,
with how long each took, the texts on screen when it failed, and the device log lines that tell
whether the app crashed, froze or was started at all.
"""

import json
import pathlib
import re
import sys

STEPS_TO_SHOW = 12
LOG_LINES_TO_SHOW = 15
TEXTS_TO_SHOW = 40
APP = "com.stasdi.impostorleague"
# System lines about the app: started, shown, killed, crashed or frozen.
SYSTEM_PATTERN = re.compile(
    rf"FATAL EXCEPTION|Fatal signal|ANR in|Displayed {APP}|"
    rf"(Start proc|has died|Killing|Force stopping|crash).*{APP}|{APP}.*(died|crash)"
)
START_PATTERN = re.compile(rf"Start proc (\d+):{APP}")
# "12-08 19:25:59.038 I/Tag( 1234): message": level and process id.
# Warnings every start of the app prints, which say nothing about a failure.
NOISE = re.compile(r"ViewManagerPropertyUpdater|ResourcesManager|CatalystInstance|is deprecated")
LINE_PATTERN = re.compile(r"^\S+ \S+ ([VDIWEF])/[^(]*\(\s*(\d+)\)")


def describe(command: dict) -> str:
    name, args = next(iter(command.items()))
    details = {k: v for k, v in args.items() if k not in ("optional", "label")} if isinstance(args, dict) else args
    return f"{name} {json.dumps(details, ensure_ascii=False)[:120]}"


def screen_texts(flow_dir: pathlib.Path) -> list[str]:
    """Texts in the screen hierarchy Maestro saved when the step failed, without the status bar."""
    texts: list[str] = []

    def walk(node: dict) -> None:
        attributes = node.get("attributes", {})
        if attributes.get("resource-id", "").startswith("com.android.systemui:"):
            return
        for key in ("text", "accessibilityText", "resource-id"):
            value = attributes.get(key)
            if value:
                texts.append(f"{key}={value}")
        for child in node.get("children", []):
            walk(child)

    for path in sorted(flow_dir.glob("screen-hierarchy/*.json")):
        walk(json.loads(path.read_text()))
    return texts[:TEXTS_TO_SHOW]


def log_lines(flow_dir: pathlib.Path) -> tuple[list[str], list[str]]:
    """System lines about the app, and the warnings and errors of the app's last process."""
    path = flow_dir / "logs" / "device-logcat.txt"
    if not path.exists():
        return [], []
    lines = path.read_text(errors="replace").splitlines()
    starts = [match.group(1) for line in lines if (match := START_PATTERN.search(line))]
    app_pid = starts[-1] if starts else None

    def from_app(line: str) -> bool:
        match = LINE_PATTERN.match(line)
        return bool(
            match and match.group(2) == app_pid and match.group(1) in "WEF" and not NOISE.search(line)
        )

    system = [line[:200] for line in lines if SYSTEM_PATTERN.search(line)]
    app = [line[:200] for line in lines if from_app(line)]
    return system[-LOG_LINES_TO_SHOW:], app[-LOG_LINES_TO_SHOW:]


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
    system, app = log_lines(path.parent)
    print("Device log, the app started, shown, killed, crashed or frozen:")
    print("\n".join(f"  {line}" for line in system) if system else "  nothing")
    print("Device log, warnings and errors of the app's last process:")
    print("\n".join(f"  {line}" for line in app) if app else "  nothing")
    texts = screen_texts(path.parent)
    empty = "nothing but the status bar (no readable window: a splash screen or a blank window)"
    print(f"Screen when it failed: {', '.join(texts) if texts else empty}")
