"""Holds work while the company is paused or the CEO's Claude subscription is running high.

Everyone shares the CEO's subscription, so runs only start below a line:
LINE_5H percent of the 5-hour window and LINE_WEEK percent of the week (repo
variables USAGE_LINE_5H and USAGE_LINE_WEEK). Exits 1 to hold. The failed step's
name starts with "Hold", which is how resume.py finds the run and restarts it.
If usage can't be read, it holds too.
"""

import json
import os
import subprocess
import sys
import tempfile

PROBE = ["npx", "--yes", "@anthropic-ai/claude-code@latest", "-p", "--model", "claude-haiku-5-5",
         "--output-format", "stream-json", "--verbose"]


def read_usage(output):
    """The last rate_limit_info in Claude Code's stream-json output, or None."""
    info = None
    for line in output.splitlines():
        try:
            message = json.loads(line)
        except ValueError:
            continue
        if isinstance(message, dict) and message.get("type") == "rate_limit_event":
            info = message.get("rate_limit_info") or info
    return info


def reason_to_hold(info, line_5h, line_week):
    """Why work should wait, or None."""
    if not info:
        return "couldn't read the subscription's usage"
    if info.get("status") == "rejected":
        return "the subscription's limit is reached"
    windows = info.get("unifiedWindows") or {}
    for key, line, name in (("five_hour", line_5h, "5-hour window"), ("seven_day", line_week, "week")):
        used = (windows.get(key) or {}).get("utilization")
        if used is None:
            return f"couldn't read usage of the {name}"
        if used * 100 >= line:
            return f"{used:.0%} of the {name} is used, and the line is {line:g}%"
    return None


def check(pause_counts=True):
    if pause_counts and os.environ.get("PAUSED") == "true":
        return "the CEO paused the company"
    with tempfile.TemporaryDirectory() as empty:  # no project files for the probe to read
        result = subprocess.run(PROBE, input="Reply with: ok", capture_output=True, text=True, cwd=empty, timeout=240)
    info = read_usage(result.stdout)
    for key, window in ((info or {}).get("unifiedWindows") or {}).items():
        print(f"{key}: {window.get('utilization', 0):.0%} used")
    return reason_to_hold(info, float(os.environ["LINE_5H"]), float(os.environ["LINE_WEEK"]))


if __name__ == "__main__":
    # --ran-out: after a failed run, whose failure may be the limit itself.
    reason = check(pause_counts="--ran-out" not in sys.argv)
    if reason:
        print(f"::error title=Held::{reason}. This run restarts by itself once that changes.")
        sys.exit(1)
    print("Go.")
