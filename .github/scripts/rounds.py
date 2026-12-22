"""Goes round the company every few minutes and wakes whoever should be awake.

An employee is woken when something new is meant for them (inbox.py), or when
they have been asleep for IDLE_MINUTES. Someone already working is left alone,
and nobody is woken while usage is high (usage.py): the next round tries again.
"""

import datetime
import os
import pathlib

import inbox
import usage

IDLE_MINUTES = 60


def why_wake(runs, has_new, now):
    """Why this employee should wake now, or None."""
    if any(run["status"] != "completed" for run in runs):
        return None  # working, or about to
    wakes = [run for run in runs if run["display_title"].startswith("wake")]
    if not wakes:
        return "first time"
    if now - inbox.parse_time(wakes[0]["updated_at"]) >= datetime.timedelta(minutes=IDLE_MINUTES):
        return "it's been a while"
    # After a failed wake, wait out the idle time, so a broken setup doesn't retry every round.
    if wakes[0]["conclusion"] == "success" and has_new(inbox.last_look(runs, now)):
        return "something new"
    return None


def main():
    now = datetime.datetime.now(datetime.timezone.utc)
    team = inbox.read_team(pathlib.Path("team.md").read_text())
    threads = inbox.fetch_threads(team)
    due = []
    for login, (name, _, ceo) in team.items():
        if ceo:
            continue
        reason = why_wake(inbox.fetch_runs(name),
                          lambda since: inbox.build(login, team, threads, since, now)["wake"], now)
        print(f"{name}: {reason or 'not now'}")
        if reason:
            due.append(name)
    hold = due and usage.check()
    if hold:
        print(f"::notice title=Nobody woken::{hold}.")
        return
    for name in due:
        inbox.gh("workflow", "run", f"employee-{name}.yml", "--repo", os.environ["GITHUB_REPOSITORY"], "--ref", "main")
        print(f"Woke {name}.")


if __name__ == "__main__":
    main()
