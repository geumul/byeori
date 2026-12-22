"""Restarts the runs usage.py held, oldest first, once work can start again."""

import datetime
import json
import os
import subprocess

import usage


def gh(*args):
    return subprocess.run(["gh", "api", *args], check=True, capture_output=True, text=True).stdout


def is_held(jobs):
    return any(step["name"].startswith("Hold") and step["conclusion"] == "failure"
               for job in jobs for step in job.get("steps") or [])


def main():
    repo = os.environ["GITHUB_REPOSITORY"]
    # GitHub reruns only what is under 30 days old.
    since = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=29)
    runs = gh("--paginate", f"repos/{repo}/actions/runs?status=failure&per_page=100&created=%3E%3D{since:%Y-%m-%d}",
              "--jq", ".workflow_runs[].id").split()
    held = [run for run in sorted(runs, key=int)
            if is_held(json.loads(gh(f"repos/{repo}/actions/runs/{run}/jobs?per_page=100"))["jobs"])]
    if not held:
        print("Nothing is held.")
        return
    reason = usage.check()
    if reason:
        print(f"Still holding {len(held)}: {reason}.")
        return
    for run in held:
        try:
            gh("-X", "POST", f"repos/{repo}/actions/runs/{run}/rerun-failed-jobs")
            print(f"Restarted {run}.")
        except subprocess.CalledProcessError as error:
            print(f"::warning::couldn't restart {run}: {error.stderr.strip()}")


if __name__ == "__main__":
    main()
