"""Everyone's hours: how much of their 8-hour day their work has taken so far.

An hour is a measure of work, not of time on the clock: a run's cost divided by HOUR_COST, which employee.yml sets
(repo variables HOUR_COST and HOUR_COST_HAIKU). After each run employee.yml adds it to hours.json on main; inbox.py
shows what everyone has left when someone wakes. Nothing stops at zero. The day starts over at midnight in ZONE.
"""

import datetime
import json
import math
import os
import pathlib
import sys
import zoneinfo

DAY = 8
ZONE = zoneinfo.ZoneInfo("America/New_York")
FILE = pathlib.Path("hours.json")


def day_of(now):
    return now.astimezone(ZONE).date().isoformat()


def until_over(now):
    """How long until the day starts over, in words."""
    tomorrow = now.astimezone(ZONE).date() + datetime.timedelta(days=1)
    midnight = datetime.datetime.combine(tomorrow, datetime.time(), ZONE).astimezone(datetime.timezone.utc)
    hours = round((midnight - now).total_seconds() / 3600)
    return f"in {hours} hours" if hours > 1 else "in an hour" if hours else "in a few minutes"


def read_used(now, path=FILE):
    """{name: hours used today}"""
    try:
        data = json.loads(path.read_text())
        return data["used"] if data["day"] == day_of(now) else {}
    except (OSError, ValueError, KeyError, TypeError):
        return {}


def add(name, hours, now, path=FILE):
    used = dict(read_used(now, path))
    used[name] = round(used.get(name, 0) + hours, 2)
    path.write_text(json.dumps({"day": day_of(now), "used": dict(sorted(used.items()))}, indent=2) + "\n")


def read_cost(text):
    """What the run cost, from the action's log of it; 0 if it doesn't say."""
    try:
        messages = json.loads(text)
        return max([float(m.get("total_cost_usd") or 0) for m in messages if m.get("type") == "result"], default=0.0)
    except (ValueError, TypeError, AttributeError):
        return 0.0


def read_tokens(text):
    """What the run's tokens went on, a line per model, for the run's log."""
    lines = []
    try:
        for message in json.loads(text):
            if message.get("type") != "result":
                continue
            for model, used in (message.get("modelUsage") or {}).items():
                lines.append(f"tokens {model}: wrote {used.get('outputTokens', 0)}, "
                             f"newly read {used.get('inputTokens', 0) + used.get('cacheCreationInputTokens', 0)}, "
                             f"reread {used.get('cacheReadInputTokens', 0)}, cost {used.get('costUSD', 0):.4f}")
            thought = ((message.get("usage") or {}).get("output_tokens_details") or {}).get("thinking_tokens")
            lines.append(f"steps {message.get('num_turns')}, of what it wrote, thinking: {thought}")
    except (ValueError, TypeError, AttributeError):
        pass
    return lines


def describe(name, names, used, now):
    """The lines for the top of their list."""
    def left(who):
        return math.floor((DAY - used.get(who, 0)) * 2) / 2  # to the half hour
    mine = left(name)
    first = f"{mine:g} of {DAY} hours left" if mine >= 0 else f"all {DAY} hours used, and {-mine:g} over"
    others = ", ".join(f"{who} {left(who):g}" if left(who) >= 0 else f"{who} {-left(who):g} over"
                       for who in names if who != name)
    return [f"Your day: {first}. It starts over {until_over(now)}."] + ([f"Everyone else's hours left: {others}."] if others else [])


if __name__ == "__main__":
    if sys.argv[1] == "cost":  # cost <the action's log>
        log = pathlib.Path(sys.argv[2])
        text = log.read_text() if log.exists() else ""
        print(f"cost={read_cost(text):.4f}")
        print("\n".join(read_tokens(text)), file=sys.stderr)  # stdout goes to GITHUB_OUTPUT
    else:  # add <name> <cost>, with HOUR_COST
        add(sys.argv[2], float(sys.argv[3] or 0) / float(os.environ["HOUR_COST"]),
            datetime.datetime.now(datetime.timezone.utc))
