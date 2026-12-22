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


def decide(sender, body="@geumul-bo thoughts?", title="A topic", **issue):
    event = {"issue": {"number": 7, "title": title, **issue}, "comment": comment(sender, body)}
    return gate.decide(event, "geumul-bo", TEAM)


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

    def test_opened_issue_and_pull_request(self):
        event = {"issue": {"number": 7, "title": "New", **comment(ANA, "@geumul-bo please")}}
        self.assertTrue(gate.decide(event, "geumul-bo", TEAM)["go"])
        self.assertIn("gh pr view 7", decide(ANA, pull_request={"url": "x"})["prompt"])


if __name__ == "__main__":
    unittest.main()
