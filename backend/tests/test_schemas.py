import unittest
from pydantic import ValidationError

from app.schemas import CoachRequest, CoachingContext, GoalSnapshot, RecapRequest


class SchemaTests(unittest.TestCase):
    def test_coach_defaults_to_empty_general_context(self):
        request = CoachRequest(message="Help me plan")
        self.assertEqual(request.context.mode, "general")
        self.assertEqual(request.context.goals, [])
        self.assertEqual(request.history, [])

    def test_goal_status_is_restricted_to_known_values(self):
        data = dict(name="Running", category="Fitness", actual=1, planned=2,
                    expected=1, unit="runs", status="on_track")
        self.assertEqual(GoalSnapshot(**data).status, "on_track")
        with self.assertRaises(ValidationError):
            GoalSnapshot(**{**data, "status": "great"})

    def test_rejects_extra_fields_and_out_of_bounds_values(self):
        with self.assertRaises(ValidationError):
            CoachingContext(unapproved=True)
        with self.assertRaises(ValidationError):
            GoalSnapshot(name="Run", category="Fitness", actual=-1, planned=2,
                         expected=1, unit="runs", status="behind")

    def test_limits_message_history_and_journal_sizes(self):
        with self.assertRaises(ValidationError):
            CoachRequest(message="x" * 1501)
        with self.assertRaises(ValidationError):
            CoachRequest(message="ok", history=[{"role": "user", "text": "x"}] * 7)
        with self.assertRaises(ValidationError):
            CoachingContext(journal=["entry"] * 8)

    def test_recap_label_is_required(self):
        with self.assertRaises(ValidationError):
            RecapRequest(period_label="", context=CoachingContext())


if __name__ == "__main__":
    unittest.main()
