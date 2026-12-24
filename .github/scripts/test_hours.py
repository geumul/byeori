"""python3 -m unittest discover .github/scripts"""

import datetime
import json
import pathlib
import tempfile
import unittest

import hours
import inbox

NOW = datetime.datetime(2026, 1, 21, 12, tzinfo=datetime.timezone.utc)  # a Wednesday


class Hours(unittest.TestCase):
    def test_day_starts_at_midnight_there(self):
        at = lambda month, hour, minute=0: datetime.datetime(2026, month, 20, hour, minute, tzinfo=datetime.timezone.utc)
        self.assertEqual([hours.day_of(at(1, 4, 59)), hours.day_of(at(1, 5))], ["2026-01-19", "2026-01-20"])
        self.assertEqual([hours.day_of(at(7, 3, 59)), hours.day_of(at(7, 4))], ["2026-07-19", "2026-07-20"])
        self.assertEqual([hours.until_over(at(1, *when)) for when in ((5, 0), (3, 0), (4, 0), (4, 50))],
                         ["in 24 hours", "in 2 hours", "in an hour", "in a few minutes"])

    def test_adds_up_and_starts_over(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder, "hours.json")
            self.assertEqual(hours.read_used(NOW, path), {})
            hours.add("bo", 1.5, NOW, path)
            hours.add("ana", 2, NOW, path)
            hours.add("bo", 0.25, NOW, path)
            self.assertEqual(hours.read_used(NOW, path), {"ana": 2, "bo": 1.75})
            later = NOW + datetime.timedelta(days=1)
            self.assertEqual(hours.read_used(later, path), {})
            hours.add("ana", 1, later, path)
            self.assertEqual(hours.read_used(later, path), {"ana": 1})
            for broken in ("", "[]", "{}", '{"day": 1}'):
                path.write_text(broken)
                self.assertEqual(hours.read_used(NOW, path), {}, broken)

    def test_cost(self):
        self.assertEqual(hours.read_cost(json.dumps([{"type": "system"}, {"type": "result", "total_cost_usd": 1.25}])), 1.25)
        for text in ("", "{}", "[]", "[1]", '[{"type": "result"}]'):
            self.assertEqual(hours.read_cost(text), 0, text)

    def test_tokens(self):
        used = {"inputTokens": 1, "cacheCreationInputTokens": 20, "cacheReadInputTokens": 300, "outputTokens": 4, "costUSD": 0.5}
        self.assertEqual(hours.read_tokens(json.dumps([{"type": "result", "num_turns": 7, "modelUsage": {"m": used}}])),
                         ["tokens m: wrote 4, newly read 21, reread 300, cost 0.5000",
                          "steps 7, of what it wrote, thinking: None"])
        for text in ("", "{}", "[]", "[1]", '[{"type": "result", "modelUsage": []}]'):
            hours.read_tokens(text)

    def test_describe(self):
        names = ["ana", "bo", "cy"]
        self.assertEqual(hours.describe("ana", names, {"ana": 2.4, "bo": 10.5, "cy": 0.02}, NOW),
                         ["Your day: 5.5 of 8 hours left. It starts over in 17 hours.",
                          "Everyone else's hours left: bo 2.5 over, cy 7.5."])
        self.assertEqual(hours.describe("bo", names, {"bo": 10}, NOW)[0],
                         "Your day: all 8 hours used, and 2 over. It starts over in 17 hours.")

    def test_on_the_list_but_not_the_open_wake(self):
        box = {"new": ["x"], "older": [], "waiting": [], "going_on": []}
        for new in (["x"], []):
            self.assertTrue(inbox.write_prompt({**box, "new": new}, day=["Your day"]).startswith("Your day\n\nYou're awake"))
        self.assertNotIn("Your day", inbox.write_prompt(box, open_wake=True, day=["Your day"]))


if __name__ == "__main__":
    unittest.main()
