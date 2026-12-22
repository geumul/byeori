"""python3 -m unittest discover .github/scripts"""

import unittest

import gate

TEAM = gate.read_team("""
| Name | Role | GitHub | Since |
| --- | --- | --- | --- |
| the CEO | CEO | @Boss | 2026-01-01 |
| ana | [tech lead](roles/tech-lead.md) | @geumul-ana | 2026-01-01 |
| bo | [designer](roles/designer.md) | @geumul-bo | 2026-01-01 |
""")
ANA, BO, CEO = "geumul-ana[bot]", "geumul-bo[bot]", "Boss"


def comment(login, body="hi"):
    return {"user": {"login": login}, "body": body, "html_url": "https://example.test/1"}


def decide(sender, body="@geumul-bo thoughts?", title="A topic", thread=(), wakes=1, **issue):
    event = {"issue": {"number": 7, "title": title, **issue}, "comment": comment(sender, body)}
    return gate.decide(event, "geumul-bo", TEAM, lambda: list(thread), lambda: wakes)


class Gate(unittest.TestCase):
    def test_team(self):
        self.assertEqual(TEAM, {"boss": ("the CEO", "CEO", True), ANA: ("ana", "tech lead", False),
                                BO: ("bo", "designer", False)})

    def test_colleague_and_ceo_wake(self):
        result = decide(ANA)
        self.assertTrue(result["go"])
        self.assertEqual(result["bot"], ANA)
        self.assertIn("ana (tech lead)", result["prompt"])
        self.assertNotIn("\n", result["prompt"])
        self.assertEqual((decide(CEO)["go"], decide(CEO)["bot"]), (True, ""))

    def test_others_do_not(self):
        for login in (BO, "stranger", "geumul-ana", "geumul-candidate[bot]", "github-actions[bot]", "Boss[bot]"):
            self.assertFalse(decide(login)["go"], login)

    def test_only_direct_mentions(self):
        for body in ("> @geumul-bo said", "`@geumul-bo`", "```\n@geumul-bo\n```", "@geumul-bob", "x@geumul-bo", "bo", None):
            self.assertFalse(decide(ANA, body)["go"], body)
        for body in ("@geumul-bo", "cc (@geumul-bo).", "> quote\n@Geumul-Bo, yes"):
            self.assertTrue(decide(ANA, body)["go"], body)

    def test_interviews(self):
        self.assertFalse(decide(ANA, title="Interview: cy")["go"])
        self.assertTrue(decide(CEO, title="Interview: cy")["go"])

    def test_thread_limit(self):
        full = [comment(ANA), comment(BO)] * (gate.THREAD_LIMIT // 2)
        self.assertTrue(decide(ANA, thread=full[1:])["go"])
        stopped = decide(ANA, thread=full)
        self.assertFalse(stopped["go"])
        self.assertTrue(stopped["notice"].startswith(gate.NOTICE))
        said = comment("github-actions[bot]", stopped["notice"])
        self.assertEqual(decide(ANA, thread=full + [said])["notice"], "")
        self.assertTrue(decide(CEO, thread=full)["go"])
        self.assertTrue(decide(ANA, thread=full + [said, comment(CEO)])["go"])
        self.assertFalse(decide(ANA, thread=full + [comment("stranger")])["go"])

    def test_daily_limit(self):
        self.assertTrue(decide(ANA, wakes=gate.DAILY_LIMIT)["go"])
        self.assertFalse(decide(ANA, wakes=gate.DAILY_LIMIT + 1)["go"])
        self.assertTrue(decide(CEO, wakes=99)["go"])

    def test_opened_issue_and_pull_request(self):
        event = {"issue": {"number": 7, "title": "New", **comment(ANA, "@geumul-bo please")}}
        self.assertTrue(gate.decide(event, "geumul-bo", TEAM, lambda: [], lambda: 1)["go"])
        self.assertIn("gh pr view 7", decide(ANA, pull_request={"url": "x"})["prompt"])


if __name__ == "__main__":
    unittest.main()
