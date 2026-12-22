"""Decides whether a mention wakes an employee. Run by employee.yml before any work.

Only people in team.md can wake anyone: the CEO anywhere, colleagues anywhere but
interviews. How much work gets done is limited by usage.py, not here.
"""

import json
import os
import pathlib
import re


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


def decide(event, slug, team):
    """{go, reason, prompt, bot} for this event."""
    def no(reason):
        return {"go": False, "reason": reason, "prompt": "", "bot": ""}

    issue, post = event["issue"], event.get("comment") or event["issue"]
    login = post["user"]["login"].lower()
    if login == f"{slug}[bot]".lower():
        return no("their own comment")
    if login not in team:
        return no(f"{login} is not in team.md")
    if not mentions(post["body"], slug):
        return no("not a direct mention (quoted, in code, or another name)")
    name, role, ceo = team[login]
    if not ceo and re.match(r"(Interview|Opening): ", issue["title"]):
        return no("interviews run in fixed rounds; colleagues don't wake each other there")
    kind = "pr" if issue.get("pull_request") else "issue"
    who = "The CEO" if ceo else f"Your colleague {name} ({role})"
    number = int(issue["number"])
    prompt = (f"{who} mentioned you on {kind} #{number}: {post['html_url']} . Read the whole thread with "
              f"gh {kind} view {number} --comments, then do what is asked of you there, within your role. Answer "
              f"with one new comment using gh {kind} comment {number}. If you need a colleague to act, mention "
              "them by their handle in team.md: that wakes them, so do it only when you need them. If nothing "
              "needs an answer from you, don't comment.")
    return {"go": True, "reason": f"mentioned by {login}", "prompt": prompt, "bot": "" if ceo else login}


def main():
    slug = os.environ["APP_SLUG"]
    event = json.loads(pathlib.Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    result = decide(event, slug, read_team(pathlib.Path("team.md").read_text()))
    print(f"{'Waking' if result['go'] else 'Not waking'} {slug}: {result['reason']}")
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        out.write(f"go={str(result['go']).lower()}\nprompt={result['prompt']}\nbot={result['bot']}\n")


if __name__ == "__main__":
    main()
