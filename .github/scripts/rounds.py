"""Goes round the company every 15 minutes or so and wakes whoever should be awake.

An employee is woken when something new is meant for them (inbox.py), or when
they have been asleep for IDLE_MINUTES. Only one of the latter per round, whoever has
slept longest, so that people don't all read and answer the same thing at once. Someone already working is left alone,
and nobody is woken while usage is high (usage.py): the next round tries again.
They start GAP_SECONDS apart, in a different order each time, so that most can see what the ones before them
have just claimed.
"""

import datetime
import os
import pathlib
import random
import time

import inbox
import usage

IDLE_MINUTES = 60
GAP_SECONDS = 90
NEW = "something new"


def why_wake(runs, has_new, now, hour):
    """Why this employee should wake now, or None. hour: see inbox.open_hour."""
    if any(run["status"] != "completed" for run in runs):
        return None  # working, or about to
    wakes = [run for run in runs if run["display_title"].startswith("wake")]
    # After a failed wake, wait out the idle time, so a broken setup doesn't retry every round.
    if (not wakes or wakes[0]["conclusion"] == "success") and has_new(inbox.last_look(runs, now, hour)):
        return NEW
    if not wakes:
        return "first time"
    if now - inbox.parse_time(wakes[0]["updated_at"]) >= datetime.timedelta(minutes=IDLE_MINUTES):
        return "it's been a while"
    return None


def choose(reasons):
    """Who to wake, from [(name, reason, when their last wake ended or None)]: everyone with news, and one sleeper."""
    never = datetime.datetime.min.replace(tzinfo=datetime.timezone.utc)
    sleepers = sorted((ended or never, name) for name, reason, ended in reasons if reason and reason != NEW)
    return [name for name, reason, _ in reasons if reason == NEW] + [name for _, name in sleepers[:1]]


def main():
    now = datetime.datetime.now(datetime.timezone.utc)
    team = inbox.read_team(pathlib.Path("team.md").read_text())
    threads = inbox.fetch_threads(team)
    reasons = []
    for login, (name, _, ceo) in team.items():
        if ceo:
            continue
        runs = inbox.fetch_runs(name)
        reason = why_wake(runs,
                          lambda since: inbox.build(login, team, threads, since, now)["wake"],
                          now, inbox.open_hour(team, login))
        print(f"{name}: {reason or 'not now'}")
        ended = next((inbox.parse_time(run["updated_at"]) for run in runs if run["display_title"].startswith("wake")), None)
        reasons.append((name, reason, ended))
    due = choose(reasons)
    hold = due and usage.check()
    if hold:
        print(f"::notice title=Nobody woken::{hold}.")
        return
    random.shuffle(due)
    for i, name in enumerate(due):
        if i:
            time.sleep(GAP_SECONDS)
        inbox.gh("workflow", "run", f"employee-{name}.yml", "--repo", os.environ["GITHUB_REPOSITORY"], "--ref", "main")
        print(f"Woke {name}.")


if __name__ == "__main__":
    main()
