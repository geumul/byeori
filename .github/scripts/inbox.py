"""What is waiting for an employee when they wake, put together from GitHub each time.

Nothing is stored: messages are the issues, pull requests and comments of every
public geumul repo, and "since you last looked" is when the employee's last
completed wake started. Only what people in team.md write is listed.
Once a day each of them wakes without the list, to think about what we should be
doing; a wake where nothing is new asks the same.
Run by employee.yml, it writes the prompt for the wake; rounds.py uses it to see
who has something new.
"""

import datetime
import json
import os
import pathlib
import re
import secrets
import subprocess

import hours

REMIND_DAYS = 7  # unanswered mentions are listed this long
WAITING_DAYS = 14  # what they asked others is listed this long
GOING_ON = 15  # how many other conversations to list
OPEN_HOUR = 4  # UTC. The first in team.md wakes without a list once a day from this hour, the next an hour later, ...

QUESTION = """What should we be doing that we aren't? What are we doing that we should stop? Look around however you
like: use what we've made, see what people outside say, or just think. If something comes of it, open an issue and say
it, even half-baked. If nothing does, that's fine too."""

QUERY = """query($org: String!) { organization(login: $org) {
  repositories(first: 25, isArchived: false, privacy: PUBLIC, orderBy: {field: UPDATED_AT, direction: DESC}) { nodes {
    nameWithOwner
    issues(first: 30, orderBy: {field: UPDATED_AT, direction: DESC}) { nodes { ...issue } }
    pullRequests(first: 15, orderBy: {field: UPDATED_AT, direction: DESC}) { nodes { ...pull } }
  } } } }
fragment who on Actor { login __typename }
fragment issue on Issue { number title url state createdAt body author { ...who } labels(first: 5) { nodes { name } }
  comments(last: 50) { nodes { createdAt body author { ...who } } } }
fragment pull on PullRequest { number title url state createdAt body author { ...who } labels(first: 5) { nodes { name } }
  comments(last: 50) { nodes { createdAt body author { ...who } } }
  reviews(last: 10) { nodes { createdAt body author { ...who } comments(first: 20) { nodes { body } } } } }"""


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


def mentions(body, login):
    """Whether the text mentions this login's handle itself, not in a quote or in code."""
    handle = login.removesuffix("[bot]")
    body = re.sub(r"```.*?(```|\Z)", "", body or "", flags=re.S)
    body = re.sub(r"`[^`\n]*`", "", body)
    body = "\n".join(line for line in body.splitlines() if not line.lstrip().startswith(">"))
    return bool(re.search(rf"(?<![\w@/-])@{re.escape(handle)}(?![\w-])", body, re.I))


def parse_time(text):
    return datetime.datetime.fromisoformat(text.replace("Z", "+00:00"))


def read_threads(data, team):
    """Issues and pull requests someone on the team wrote in, with only the team's posts, oldest first."""
    def post(node, kind):
        author = node["author"] or {"login": "ghost", "__typename": "User"}
        login = author["login"].lower() + ("[bot]" if author["__typename"] == "Bot" else "")
        bodies = [node["body"]] + [comment["body"] for comment in (node.get("comments") or {}).get("nodes", [])]
        return {"login": login, "at": parse_time(node["createdAt"]), "kind": kind,
                "body": "\n\n".join(bodies) if kind == "review" else node["body"]}

    threads = []
    for repo in data["data"]["organization"]["repositories"]["nodes"]:
        for kind, nodes in (("issue", repo["issues"]["nodes"]), ("pr", repo["pullRequests"]["nodes"])):
            for node in nodes:
                if re.match(r"(Interview|Opening): ", node["title"]):
                    continue  # these run in fixed rounds, set up by the CEO
                posts = [post(node, "opened")] + [post(c, "comment") for c in node["comments"]["nodes"]]
                posts += [post(r, "review") for r in (node.get("reviews") or {}).get("nodes", [])]
                posts = sorted((p for p in posts if p["login"] in team), key=lambda p: p["at"])
                if posts:
                    labels = {label["name"] for label in node["labels"]["nodes"]}
                    threads.append({
                        "kind": kind, "number": node["number"], "url": node["url"], "open": node["state"] == "OPEN",
                        "title": re.sub(r"\s+", " ", node["title"])[:120], "posts": posts,
                        "off_topic": "off-topic" in labels, "vision": "vision" in labels})
    return threads


def age(at, now):
    minutes = int((now - at).total_seconds() // 60)
    for size, unit in ((1440, "day"), (60, "hour")):
        if minutes >= size:
            return f"{minutes // size} {unit}{'s' if minutes // size > 1 else ''} ago"
    return "just now"


def build(me, team, threads, since, now):
    """{new, older, waiting, going_on: [line]} and wake: whether something new is meant for them."""
    box = {"new": [], "older": [], "waiting": [], "going_on": [], "wake": False}
    remind = now - datetime.timedelta(days=REMIND_DAYS)
    who = lambda post: "the CEO" if team[post["login"]][2] else team[post["login"]][0]
    for thread in sorted(threads, key=lambda t: t["posts"][-1]["at"], reverse=True):
        posts = thread["posts"]
        mine = [p for p in posts if p["login"] == me]
        answered = mine[-1]["at"] if mine else remind
        opened = posts[0]["kind"] == "opened" and posts[0]["login"] == me
        kind = "pull request" if thread["kind"] == "pr" else "issue"
        where = f"{kind} \"{thread['title']}\"{' (off-topic)' if thread['off_topic'] else ''} {thread['url']}"
        # What came in since the last wake started counts even if they wrote after it: they may not have seen it.
        unread = [p for p in posts if p["login"] != me and p["at"] > max(min(answered, since), remind)]
        fresh = [p for p in unread if p["at"] > since]
        from_ceo = [p for p in fresh if team[p["login"]][2]]
        to_me = [p for p in unread if mentions(p["body"], me)]
        listed = True
        if any(p["at"] > since for p in to_me):
            box["new"].append(f"{who(to_me[-1])} mentioned you on {where}, {age(to_me[-1]['at'], now)}")
            box["wake"] = True
        elif opened and any(p["kind"] == "review" for p in fresh):
            review = [p for p in fresh if p["kind"] == "review"][-1]
            box["new"].append(f"{who(review)} reviewed your {where}, {age(review['at'], now)}")
            box["wake"] = True
        elif thread["vision"] and from_ceo:  # meant for everyone, whether they have written there or not
            box["new"].append(f"{who(from_ceo[-1])} wrote on {where}, {age(from_ceo[-1]['at'], now)}")
            box["wake"] = True
        elif mine and fresh:
            last = (from_ceo or fresh)[-1]
            box["new"].append(f"{who(last)} wrote on {where}, which you're part of, {age(last['at'], now)}")
            box["wake"] = box["wake"] or bool(from_ceo)
        elif any(p["at"] > answered for p in to_me) and thread["open"]:
            box["older"].append(f"{who(to_me[-1])} mentioned you on {where}, {age(to_me[-1]['at'], now)}")
        else:
            listed = False
        if not thread["open"]:
            continue
        # What they may be waiting for: people they mentioned who haven't written since, or a thread nobody joined.
        asked = {}
        for post in mine:
            if post["at"] > now - datetime.timedelta(days=WAITING_DAYS):
                for login in team:
                    if login != me and mentions(post["body"], login):
                        asked[login] = post["at"]
        silent = {login: at for login, at in asked.items()
                  if not any(p["login"] == login and p["at"] > at for p in posts)}
        if silent:
            # A mention isn't always a question, so say only what is known.
            names = " and ".join("the CEO" if team[login][2] else team[login][0] for login in silent)
            box["waiting"].append(f"you mentioned {names} on {where}, {age(min(silent.values()), now)}, "
                                  "and nothing from them there since")
        elif opened and len(mine) == len(posts) and \
                datetime.timedelta(days=1) < now - posts[0]["at"] < datetime.timedelta(days=WAITING_DAYS):
            box["waiting"].append(f"nobody has answered your {where}, opened {age(posts[0]['at'], now)}")
        elif not mine and not listed and posts[-1]["at"] > remind and len(box["going_on"]) < GOING_ON:
            others = sorted({who(p) for p in posts})
            box["going_on"].append(f"{where}: {', '.join(others)}, last {age(posts[-1]['at'], now)}")
    return box


def write_prompt(box, open_wake=False, week=()):
    sections = (("New since you last looked", "new"), ("Older, and you haven't answered", "older"),
                ("Quiet since you wrote, which may be fine", "waiting"), ("Going on without you", "going_on"))
    question = QUESTION.replace("\n", " ")
    if open_wake:
        return "\n".join(["You're awake, and this time there's no list. What's waiting will keep until your next wake.",
                          "", f"Forget what's open for a moment. {question}"])
    if box["new"]:
        lines = ["You're awake, and this time is yours. Here is what is around, put together from GitHub:"]
    else:
        lines = ["You're awake, this time is yours, and nothing new is waiting for you.", "", question]
        if any(box[key] for _, key in sections):
            lines += ["", "If you'd rather pick something up, here is what is around, put together from GitHub:"]
    if week:
        lines = [*week, "", *lines]
    for title, key in sections:
        if box[key]:
            lines += ["", f"{title}:"] + [f"- {line}" for line in box[key]]
    lines += ["", "Read your notes, then choose what to do, in what order, and when to stop: one thing, several, or "
              "nothing. Nothing above has to be answered now, or by you. \"Every run\" in the handbook says how this "
              "works. Read a whole thread before you write in it (gh issue view or gh pr view, with --comments and "
              "--repo). To look further: gh search issues and gh search prs, with --owner geumul."]
    return "\n".join(lines)


def gh(*args):
    return subprocess.run(["gh", *args], check=True, capture_output=True, text=True).stdout


def fetch_threads(team):
    org = os.environ["GITHUB_REPOSITORY"].split("/")[0]
    return read_threads(json.loads(gh("api", "graphql", "-f", f"query={QUERY}", "-f", f"org={org}")), team)


def fetch_runs(name):
    """The employee's latest runs, newest first."""
    path = f"repos/{os.environ['GITHUB_REPOSITORY']}/actions/workflows/employee-{name}.yml/runs?per_page=100"
    return json.loads(gh("api", path))["workflow_runs"]


def open_hour(team, login):
    """The hour (UTC) from which this employee's next wake is the day's one without a list."""
    return (OPEN_HOUR + [who for who, (_, _, ceo) in team.items() if not ceo].index(login)) % 24


def is_open(at, runs, hour):
    """Whether the wake that started then is the day's one without a list: the first since that hour came round."""
    start = at.replace(hour=hour, minute=0, second=0, microsecond=0)
    if start > at:
        start -= datetime.timedelta(days=1)
    before = [parse_time(run["created_at"]) for run in runs
              if run["display_title"].startswith("wake") and run["conclusion"] == "success"]
    before = [wake for wake in before if wake < at]
    return bool(before) and max(before) < start  # someone's very first wake has a list


def last_look(runs, now, hour):
    """When their last completed wake with a list started; a week ago if there is none."""
    for run in runs:
        if run["display_title"].startswith("wake") and run["conclusion"] == "success":
            at = parse_time(run["created_at"])
            if not is_open(at, runs, hour):
                return at
    return now - datetime.timedelta(days=REMIND_DAYS)


def main():
    now = datetime.datetime.now(datetime.timezone.utc)
    team = read_team(pathlib.Path("team.md").read_text())
    login = f"{os.environ['APP_SLUG']}[bot]".lower()
    runs, hour = fetch_runs(os.environ["NAME"]), open_hour(team, login)
    # Judged by when this run was created, as last_look will judge it afterwards.
    started = next((parse_time(run["created_at"]) for run in runs if str(run["id"]) == os.environ["GITHUB_RUN_ID"]), now)
    box = build(login, team, fetch_threads(team), last_look(runs, now, hour), now)
    names = [name for name, _, ceo in team.values() if not ceo]
    week = hours.describe(os.environ["NAME"], names, hours.read_used(now))
    prompt = write_prompt(box, is_open(started, runs, hour), week)
    print(prompt)
    mark = secrets.token_hex(16)
    with open(os.environ["GITHUB_OUTPUT"], "a") as out:
        out.write(f"prompt<<{mark}\n{prompt}\n{mark}\n")


if __name__ == "__main__":
    main()
