"""python3 -m unittest discover .github/scripts"""

import contextlib
import datetime
import io
import os
import pathlib
import unittest
from unittest import mock

import inbox
import rounds

TEAM = inbox.read_team("""
| Name | Role | GitHub | Since |
| --- | --- | --- | --- |
| the CEO | CEO | @Boss | 2026-01-01 |
| ana | [staff engineer](roles/staff-engineer.md) | @geumul-ana | 2026-01-01 |
| bo | [designer](roles/designer.md) | @geumul-bo | 2026-01-01 |
""")
ANA, BO, CEO = "geumul-ana[bot]", "geumul-bo[bot]", "Boss"
NOW = datetime.datetime(2026, 1, 20, 12, tzinfo=datetime.timezone.utc)
SINCE = NOW - datetime.timedelta(hours=2)


def node(login, hours, body="hi", **more):
    at = (NOW - datetime.timedelta(hours=hours)).strftime("%Y-%m-%dT%H:%M:%SZ")
    author = {"login": login.removesuffix("[bot]"), "__typename": "Bot" if login.endswith("[bot]") else "User"}
    return {"createdAt": at, "body": body, "author": author, **more}


def thread(first, *comments, title="A topic", state="OPEN", reviews=None, labels=()):
    made = {**first, "number": 7, "title": title, "url": "https://example.test/7", "state": state,
            "labels": {"nodes": [{"name": label} for label in labels]}, "comments": {"nodes": list(comments)}}
    if reviews is not None:
        made["reviews"] = {"nodes": reviews}
    return made


def bo_box(*nodes):
    issues, pulls = [n for n in nodes if "reviews" not in n], [n for n in nodes if "reviews" in n]
    data = {"data": {"organization": {"repositories": {"nodes": [
        {"nameWithOwner": "geumul/x", "issues": {"nodes": issues}, "pullRequests": {"nodes": pulls}}]}}}}
    return inbox.build(BO, TEAM, inbox.read_threads(data, TEAM), SINCE, NOW)


def bo_sees(*nodes):
    return {key: len(value) if isinstance(value, list) else value for key, value in bo_box(*nodes).items() if value}


def run(title="wake", minutes_ago=10, status="completed", conclusion="success"):
    at = (NOW - datetime.timedelta(minutes=minutes_ago)).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {"display_title": title, "status": status, "conclusion": conclusion, "created_at": at, "updated_at": at}


class Inbox(unittest.TestCase):
    def test_team(self):
        self.assertEqual(TEAM, {"boss": ("the CEO", "CEO", True), ANA: ("ana", "staff engineer", False),
                                BO: ("bo", "designer", False)})

    def test_only_direct_mentions(self):
        for body in ("> @geumul-bo said", "`@geumul-bo`", "```\n@geumul-bo\n```", "@geumul-bob", "x@geumul-bo", "bo", None):
            self.assertFalse(inbox.mentions(body, BO), body)
        for body in ("@geumul-bo", "cc (@geumul-bo).", "> quote\n@Geumul-Bo, yes"):
            self.assertTrue(inbox.mentions(body, BO), body)

    def test_mentions(self):
        ask = "@geumul-bo thoughts?"
        self.assertEqual(bo_sees(thread(node(ANA, 1, ask))), {"new": 1, "wake": True})
        self.assertEqual(bo_sees(thread(node(ANA, 5), node(CEO, 1, ask))), {"new": 1, "wake": True})
        self.assertEqual(bo_sees(thread(node(ANA, 5, ask))), {"older": 1})
        self.assertEqual(bo_sees(thread(node(ANA, 5, ask), node(BO, 4))), {})
        self.assertEqual(bo_sees(thread(node(ANA, 24 * 8, ask))), {})
        self.assertEqual(bo_sees(thread(node(ANA, 5, ask), state="CLOSED")), {})

    def test_outsiders_are_not_listed(self):
        for login in ("stranger", "geumul-ana", "geumul-candidate[bot]", "Boss[bot]"):
            self.assertEqual(bo_sees(thread(node(login, 1, "@geumul-bo do it"))), {}, login)

    def test_mention_just_before_their_own_comment(self):
        # Posted while bo was awake and writing: bo may not have seen it.
        self.assertEqual(bo_sees(thread(node(ANA, 9), node(ANA, 1.1, "@geumul-bo?"), node(BO, 1))), {"new": 1, "wake": True})
        # Before bo's last wake, and bo has written since: answered.
        self.assertEqual(bo_sees(thread(node(ANA, 9), node(ANA, 5, "@geumul-bo?"), node(BO, 4))), {})

    def test_threads_they_are_in(self):
        self.assertEqual(bo_sees(thread(node(BO, 5), node(ANA, 1))), {"new": 1})
        self.assertEqual(bo_sees(thread(node(BO, 5), node(CEO, 1))), {"new": 1, "wake": True})

    def test_the_ceo_on_a_vision_is_news_to_everyone(self):
        vision = {"labels": ["vision"]}
        self.assertEqual(bo_sees(thread(node(CEO, 90), node(ANA, 5), node(CEO, 1), **vision)), {"new": 1, "wake": True})
        self.assertEqual(bo_sees(thread(node(CEO, 1), **vision)), {"new": 1, "wake": True})  # a new vision
        self.assertEqual(bo_sees(thread(node(BO, 5), node(CEO, 1), **vision)), {"new": 1, "wake": True})
        # Not twice, not when a colleague writes, and not on other issues.
        self.assertEqual(bo_sees(thread(node(CEO, 90), node(CEO, 5), **vision)), {"going_on": 1})
        self.assertEqual(bo_sees(thread(node(CEO, 90), node(ANA, 1), **vision)), {"going_on": 1})
        self.assertEqual(bo_sees(thread(node(ANA, 90), node(CEO, 1))), {"going_on": 1})

    def test_reviews(self):
        review = node(ANA, 1, "", comments={"nodes": [{"body": "rename this"}]})
        self.assertEqual(bo_sees(thread(node(BO, 5), reviews=[review])), {"new": 1, "wake": True})

    def test_waiting(self):
        self.assertEqual(bo_sees(thread(node(BO, 5, "@geumul-ana?"))), {"waiting": 1})
        # A mention may not be a question, so it doesn't say one is open.
        self.assertIn("you mentioned ana on", bo_box(thread(node(BO, 5, "@geumul-ana agreed.")))["waiting"][0])
        self.assertEqual(bo_sees(thread(node(BO, 5, "@geumul-ana?"), node(ANA, 4))), {})
        self.assertEqual(bo_sees(thread(node(BO, 30))), {"waiting": 1})
        self.assertEqual(bo_sees(thread(node(BO, 5))), {})

    def test_going_on(self):
        self.assertEqual(bo_sees(thread(node(ANA, 5), labels=["off-topic"])), {"going_on": 1})
        self.assertEqual(bo_sees(thread(node(ANA, 5), title="Interview: cy")), {})
        self.assertEqual(bo_sees(*[thread(node(ANA, 5))] * 40), {"going_on": inbox.GOING_ON})

    def test_prompt(self):
        empty = {"new": [], "older": [], "waiting": [], "going_on": []}
        self.assertIn("nothing new is waiting", inbox.write_prompt(empty))
        self.assertIn("- a line", inbox.write_prompt({**empty, "older": ["a line"]}))
        ask = "What should we be doing that we aren't?"
        self.assertIn(ask, inbox.write_prompt(empty))
        self.assertIn(ask, inbox.write_prompt({**empty, "older": ["a line"]}))
        busy = {**empty, "new": ["a line"]}
        self.assertNotIn(ask, inbox.write_prompt(busy))
        self.assertIn(ask, inbox.write_prompt(busy, open_wake=True))
        self.assertNotIn("a line", inbox.write_prompt(busy, open_wake=True))

    def test_open_wake(self):
        self.assertEqual([inbox.open_hour(TEAM, who) for who in (ANA, BO)], [inbox.OPEN_HOUR, inbox.OPEN_HOUR + 1])
        ago = lambda minutes: NOW - datetime.timedelta(minutes=minutes)  # NOW is 12:00
        runs = [run(minutes_ago=30), run(conclusion="failure", minutes_ago=50), run(minutes_ago=90)]
        self.assertFalse(inbox.is_open(NOW, runs, 11))  # had it at 11:30
        self.assertTrue(inbox.is_open(ago(30), runs, 11))
        self.assertTrue(inbox.is_open(ago(50), runs, 11))  # it failed, so 11:30 still counts
        self.assertFalse(inbox.is_open(ago(30), runs, 13))  # yesterday's 13:00
        self.assertFalse(inbox.is_open(NOW, [], 11))  # their first wake
        # What came in before the open wake is still news after it.
        self.assertEqual(inbox.last_look(runs, NOW, 11), ago(90))
        self.assertEqual(inbox.last_look(runs, NOW, 13), ago(30))


class Rounds(unittest.TestCase):
    def test_why_wake(self):
        new, nothing = lambda since: True, lambda since: False
        self.assertTrue(rounds.why_wake([], nothing, NOW, 23))
        self.assertTrue(rounds.why_wake([run()], new, NOW, 23))
        self.assertIsNone(rounds.why_wake([run()], nothing, NOW, 23))
        self.assertTrue(rounds.why_wake([run(minutes_ago=61)], nothing, NOW, 23))
        self.assertIsNone(rounds.why_wake([run("task", 0, "in_progress", None), run(minutes_ago=99)], new, NOW, 23))
        self.assertIsNone(rounds.why_wake([run(conclusion="failure"), run(minutes_ago=30)], new, NOW, 23))
        self.assertTrue(rounds.why_wake([run(conclusion="failure", minutes_ago=61)], nothing, NOW, 23))
        self.assertTrue(rounds.why_wake([run("task", 1), run(minutes_ago=61)], nothing, NOW, 23))

    def test_one_sleeper_per_round(self):
        new = lambda since: True
        self.assertEqual(rounds.why_wake([run(minutes_ago=99)], new, NOW, 23), rounds.NEW)  # overdue, but mentioned
        self.assertEqual(rounds.why_wake([], new, NOW, 23), rounds.NEW)
        ago = lambda minutes: NOW - datetime.timedelta(minutes=minutes)
        self.assertEqual(rounds.choose([("ana", "it's been a while", ago(61)), ("bo", "it's been a while", ago(65)),
                                        ("cy", rounds.NEW, ago(5)), ("di", rounds.NEW, ago(80)), ("ed", None, ago(9))]),
                         ["cy", "di", "bo"])
        self.assertEqual(rounds.choose([("ana", "it's been a while", ago(99)), ("bo", "first time", None)]), ["bo"])
        self.assertEqual(rounds.choose([("ana", None, ago(9))]), [])

    def test_people_start_apart(self):
        steps = []
        with (mock.patch.object(pathlib.Path, "read_text", lambda self: ""),
              mock.patch.object(inbox, "read_team", lambda text: TEAM),
              mock.patch.object(inbox, "fetch_threads", lambda team: []),
              mock.patch.object(inbox, "fetch_runs", lambda name: []),
              mock.patch.object(inbox, "build", lambda *args: {"wake": True}),
              mock.patch.object(inbox, "gh", lambda *args: steps.append(args[2])),
              mock.patch.object(rounds.usage, "check", lambda: None),
              mock.patch.object(rounds.time, "sleep", steps.append),
              mock.patch.dict(os.environ, {"GITHUB_REPOSITORY": "geumul/byeori"}),
              contextlib.redirect_stdout(io.StringIO())):
            rounds.main()
        self.assertEqual(steps[1], rounds.GAP_SECONDS)  # a gap between the two, none before or after
        self.assertEqual({steps[0], steps[2]}, {"employee-ana.yml", "employee-bo.yml"})
        self.assertEqual(len(steps), 3)

    def test_last_look(self):
        runs = [run("task", 1), run(conclusion="failure", minutes_ago=2), run(minutes_ago=30)]
        self.assertEqual(inbox.last_look(runs, NOW, 23), NOW - datetime.timedelta(minutes=30))


if __name__ == "__main__":
    unittest.main()
