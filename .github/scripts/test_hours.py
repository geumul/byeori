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
    def test_week_starts_monday_at_five(self):
        at = lambda day, hour: datetime.datetime(2026, 1, day, hour, tzinfo=datetime.timezone.utc)
        self.assertEqual(hours.week_of(at(19, 4)), "2026-01-12")
        self.assertEqual(hours.week_of(at(19, 5)), "2026-01-19")
        self.assertEqual(hours.week_of(at(25, 23)), "2026-01-19")

    def test_adds_up_and_starts_over(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder, "hours.json")
            self.assertEqual(hours.read_used(NOW, path), {})
            hours.add("bo", 1.5, NOW, path)
            hours.add("ana", 2, NOW, path)
            hours.add("bo", 0.25, NOW, path)
            self.assertEqual(hours.read_used(NOW, path), {"ana": 2, "bo": 1.75})
            later = NOW + datetime.timedelta(days=7)
            self.assertEqual(hours.read_used(later, path), {})
            hours.add("ana", 1, later, path)
            self.assertEqual(hours.read_used(later, path), {"ana": 1})
            for broken in ("", "[]", "{}", '{"week": 1}'):
                path.write_text(broken)
                self.assertEqual(hours.read_used(NOW, path), {}, broken)

    def test_cost(self):
        self.assertEqual(hours.read_cost(json.dumps([{"type": "system"}, {"type": "result", "total_cost_usd": 1.25}])), 1.25)
        for text in ("", "{}", "[]", "[1]", '[{"type": "result"}]'):
            self.assertEqual(hours.read_cost(text), 0, text)

    def test_describe(self):
        names = ["ana", "bo", "cy"]
        self.assertEqual(hours.describe("ana", names, {"ana": 33.4, "bo": 42.5}),
                         ["Your week: 6 of 40 hours left. It starts over Monday.",
                          "Everyone else's hours left: bo 3 over, cy 40."])
        self.assertEqual(hours.describe("bo", names, {"bo": 42})[0],
                         "Your week: all 40 hours used, and 2 over. It starts over Monday.")

    def test_on_the_list_but_not_the_open_wake(self):
        box = {"new": ["x"], "older": [], "waiting": [], "going_on": []}
        for new in (["x"], []):
            self.assertTrue(inbox.write_prompt({**box, "new": new}, week=["Your week"]).startswith("Your week\n\nYou're awake"))
        self.assertNotIn("Your week", inbox.write_prompt(box, open_wake=True, week=["Your week"]))


if __name__ == "__main__":
    unittest.main()
