import tempfile
import unittest
from pathlib import Path

from app.quota import DailyQuota


class DailyQuotaTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = str(Path(self.temp.name) / "nested" / "quota.sqlite3")

    def tearDown(self):
        self.temp.cleanup()

    def test_allows_reservations_up_to_limit_then_rejects(self):
        quota = DailyQuota(self.path, limit=2)

        self.assertTrue(quota.reserve())
        self.assertTrue(quota.reserve())
        self.assertFalse(quota.reserve())

    def test_reservations_persist_across_instances(self):
        self.assertTrue(DailyQuota(self.path, limit=1).reserve())

        self.assertFalse(DailyQuota(self.path, limit=1).reserve())


if __name__ == "__main__":
    unittest.main()
