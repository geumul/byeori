"""Decides whether a mention wakes an employee. Run by employee.yml before any work.

Only people in team.md can wake anyone. The CEO always can. Colleagues can too,
within limits that stop two employees from waking each other forever:
  - THREAD_LIMIT employee comments on one issue since the CEO last wrote there;
  - DAILY_LIMIT wakes by colleagues per employee in 24 hours.
At a limit it says so once on the issue, and wakes nobody.
"""

import datetime
import json
import os
import pathlib
import re
import subprocess

THREAD_LIMIT = 20
DAILY_LIMIT = 20
NOTICE = "**Paused.**"  # how this script's own comments start


def read_team(text):
    """{login: (name, role, is the CEO)} from team.md's table; apps log in as <handle>[bot]."""
    team = {}
    for row in re.findall(r"^\|(.+)\|\s*$", text, re.M):
        cells = [cell.strip() for cell in row.split("|")]
        if len(cells) < 3 or not re.fullmatch(r"@[A-Za-z0-9-]+", cells[2]):
            continue
        role = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", cells[1])
        handle, ceo = cells[2][1:].lower(), role == "CEO"
        team[handle if ceo else f"{handle}[bot]"] = (cells[0], role, ceo)
    return team


def mentions(body, slug):
    """Whether the text mentions @slug itself, not in a quote or in code."""
    body = re.sub(r"```.*?(```|\Z)", "", body or "", flags=re.S)
    body = re.sub(r"`[^`\n]*`", "", body)
    body = "\n".join(line for line in body.splitlines() if not line.lstrip().startswith(">"))
    return bool(re.search(rf"(?<![\w@/-])@{re.escape(slug)}(?![\w-])", body, re.I))


def since_ceo(comments, team):
    """(employee comments, whether we already said it's paused) since the CEO last wrote."""
    count, noticed = 0, False
    for comment in comments:
        login = comment["user"]["login"].lower()
        if login in team and team[login][2]:
            count, noticed = 0, False
        elif login in team:
            count += 1
        elif login == "github-actions[bot]" and comment["body"].startswith(NOTICE):
            noticed = True
    return count, noticed


def decide(event, slug, team, get_comments, get_wakes):
    """{go, reason, prompt, bot, notice} for this event."""
    def no(reason, notice=""):
        return {"go": False, "reason": reason, "prompt": "", "bot": "", "notice": notice}

    issue, post = event["issue"], event.get("comment") or event["issue"]
    login = post["user"]["login"].lower()
    if login == f"{slug}[bot]".lower():
        return no("their own comment")
    if login not in team:
        return no(f"{login} is not in team.md")
    if not mentions(post["body"], slug):
        return no("not a direct mention (quoted, in code, or another name)")
    name, role, ceo = team[login]
    if not ceo:
        if re.match(r"(Interview|Opening): ", issue["title"]):
            return no("interviews run in fixed rounds; colleagues don't wake each other there")
        count, noticed = since_ceo(get_comments(), team)
        if count >= THREAD_LIMIT:
            return no("thread limit", "" if noticed else
                      f"{NOTICE} Employees have written {count} comments here since the CEO last did, so mentions "
                      "on this issue no longer wake anyone. A comment from the CEO restarts it.")
        if get_wakes() > DAILY_LIMIT:
            return no("daily limit", "" if noticed else
                      f"{NOTICE} {slug} has been woken by colleagues {DAILY_LIMIT} times in 24 hours, so this "
                      "mention didn't wake them. Mention them again later.")
    kind = "pr" if issue.get("pull_request") else "issue"
    who = "The CEO" if ceo else f"Your colleague {name} ({role})"
    number = int(issue["number"])
    prompt = (f"{who} mentioned you on {kind} #{number}: {post['html_url']} . Read the whole thread with "
              f"gh {kind} view {number} --comments, then do what is asked of you there, within your role. Answer "
              f"with one new comment using gh {kind} comment {number}. If you need a colleague to act, mention "
              "them by their handle in team.md: that wakes them, so do it only when you need them. If nothing "
              "needs an answer from you, don't comment.")
    return {"go": True, "reason": f"mentioned by {login}", "prompt": prompt, "bot": "" if ceo else login,
            "notice": ""}


def gh(*args):
    return subprocess.run(["gh", *args], check=True, capture_output=True, text=True).stdout


def main():
    repo, slug, name = os.environ["GITHUB_REPOSITORY"], os.environ["APP_SLUG"], os.environ["NAME"]
    event = json.loads(pathlib.Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    number = event["issue"]["number"]

    def get_comments():
        lines = gh("api", "--paginate", f"repos/{repo}/issues/{number}/comments?per_page=100",
                   "--jq", ".[] | {user: {login: .user.login}, body: .body}")
        return [json.loads(line) for line in lines.splitlines()]

    def get_wakes():
        """Colleagues' mentions of this employee in 24 hours, this one included."""
        since = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=24)
        lines = gh("api", "--paginate", f"repos/{repo}/actions/workflows/employee-{name}.yml/runs"
                   f"?per_page=100&created=%3E%3D{since:%Y-%m-%dT%H:%M:%SZ}",
                   "--jq", '.workflow_runs[] | select(.event != "workflow_dispatch" and .conclusion != "skipped"'
                           ' and (.actor.login | endswith("[bot]"))) | .id')
        return len(lines.split())

    team = read_team(pathlib.Path("team.md").read_text())
    result = decide(event, slug, team, get_comments, get_wakes)
    print(f"{'Waking' if result['go'] else 'Not waking'} {slug}: {result['reason']}")
    if result["notice"]:
        gh("issue", "comment", str(number), "--repo", repo, "--body", result["notice"])
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        out.write(f"go={str(result['go']).lower()}\nprompt={result['prompt']}\nbot={result['bot']}\n")


if __name__ == "__main__":
    main()
