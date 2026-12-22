import json
import unittest

import resume
import usage


def info(five_hour, week, status="allowed"):
    return {"status": status, "unifiedWindows": {"five_hour": {"utilization": five_hour},
                                                 "seven_day": {"utilization": week}}}


class Usage(unittest.TestCase):
    def test_lines(self):
        self.assertIsNone(usage.reason_to_hold(info(0.59, 0.69), 60, 70))
        self.assertIn("5-hour", usage.reason_to_hold(info(0.6, 0), 60, 70))
        self.assertIn("week", usage.reason_to_hold(info(0, 0.71), 60, 70))
        self.assertIn("limit", usage.reason_to_hold(info(0, 0, "rejected"), 60, 70))

    def test_unknown_usage_holds(self):
        for unknown in (None, {}, {"status": "allowed"}, info(None, 0.1)):
            self.assertIn("couldn't read", usage.reason_to_hold(unknown, 60, 70))

    def test_read(self):
        line = json.dumps({"type": "rate_limit_event", "rate_limit_info": info(0.2, 0.1)})
        self.assertEqual(usage.read_usage(f'noise\n"text"\n{{"type":"result"}}\n{line}\n'), info(0.2, 0.1))
        self.assertIsNone(usage.read_usage("not logged in"))

    def test_held(self):
        step = lambda name, conclusion: {"steps": [{"name": name, "conclusion": conclusion}]}
        self.assertTrue(resume.is_held([{"steps": None}, step("Hold if paused", "failure")]))
        self.assertFalse(resume.is_held([step("Hold if paused", "success"), step("Work", "failure")]))


if __name__ == "__main__":
    unittest.main()
