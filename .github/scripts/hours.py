"""Everyone's hours: how much of their 40-hour week their work has taken so far.

An hour is a measure of work, not of time on the clock: a run's cost divided by HOUR_COST (a repo variable), the same
for everyone. After each run employee.yml adds it to hours.json on main; inbox.py shows what everyone has left when
someone wakes. Nothing stops at zero. The week starts over when the subscription's does.
"""

import datetime
import json
import math
import os
import pathlib
import sys

WEEK = 40
FILE = pathlib.Path("hours.json")


def week_of(now):
    """The date the current week began: Monday, 05:00 UTC."""
    at = now - datetime.timedelta(hours=5)
    return (at - datetime.timedelta(days=at.weekday())).date().isoformat()


def read_used(now, path=FILE):
    """{name: hours used this week}"""
    try:
        data = json.loads(path.read_text())
        return data["used"] if data["week"] == week_of(now) else {}
    except (OSError, ValueError, KeyError, TypeError):
        return {}


def add(name, hours, now, path=FILE):
    used = dict(read_used(now, path))
    used[name] = round(used.get(name, 0) + hours, 2)
    path.write_text(json.dumps({"week": week_of(now), "used": dict(sorted(used.items()))}, indent=2) + "\n")


def read_cost(text):
    """What the run cost, from the action's log of it; 0 if it doesn't say."""
    try:
        messages = json.loads(text)
        return max([float(m.get("total_cost_usd") or 0) for m in messages if m.get("type") == "result"], default=0.0)
    except (ValueError, TypeError, AttributeError):
        return 0.0


def describe(name, names, used):
    """The lines for the top of their list."""
    def left(who):
        return math.floor(WEEK - used.get(who, 0))
    mine = left(name)
    first = f"{mine} of {WEEK} hours left" if mine >= 0 else f"all {WEEK} hours used, and {-mine} over"
    others = ", ".join(f"{who} {left(who)}" if left(who) >= 0 else f"{who} {-left(who)} over"
                       for who in names if who != name)
    return [f"Your week: {first}. It starts over Monday."] + ([f"Everyone else's hours left: {others}."] if others else [])


if __name__ == "__main__":
    if sys.argv[1] == "cost":  # cost <the action's log>
        log = pathlib.Path(sys.argv[2])
        print(f"cost={read_cost(log.read_text()) if log.exists() else 0.0:.4f}")
    else:  # add <name> <cost>, with HOUR_COST
        add(sys.argv[2], float(sys.argv[3] or 0) / float(os.environ["HOUR_COST"]),
            datetime.datetime.now(datetime.timezone.utc))
