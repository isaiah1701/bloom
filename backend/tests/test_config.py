import os
import unittest
from unittest.mock import patch

from app.config import Settings


class SettingsTests(unittest.TestCase):
    def test_defaults_are_safe_and_predictable(self):
        settings = Settings.from_env()
        self.assertEqual(settings.openai_api_key, "")
        self.assertEqual(settings.openai_model, "gpt-6-luna")
        self.assertEqual(settings.max_requests_per_day, 100)
        self.assertEqual(settings.cors_origins, ("http://localhost:8081", "http://localhost:19006"))

    def test_environment_overrides_and_strips_origins(self):
        env = {
            "OPENAI_API_KEY": "server-only",
            "OPENAI_MODEL": "test-model",
            "BLOOM_DEV_TOKEN": "dev-secret",
            "BLOOM_QUOTA_DB": "/tmp/bloom-test.db",
            "BLOOM_MAX_REQUESTS_PER_DAY": "12",
            "BLOOM_CORS_ORIGINS": " https://one.example, ,https://two.example ",
        }
        with patch.dict(os.environ, env, clear=True):
            settings = Settings.from_env()
        self.assertEqual(settings.openai_api_key, "server-only")
        self.assertEqual(settings.openai_model, "test-model")
        self.assertEqual(settings.dev_token, "dev-secret")
        self.assertEqual(settings.quota_db, "/tmp/bloom-test.db")
        self.assertEqual(settings.max_requests_per_day, 12)
        self.assertEqual(settings.cors_origins, ("https://one.example", "https://two.example"))

    def test_quota_limit_is_clamped_to_one(self):
        with patch.dict(os.environ, {"BLOOM_MAX_REQUESTS_PER_DAY": "0"}):
            self.assertEqual(Settings.from_env().max_requests_per_day, 1)


if __name__ == "__main__":
    unittest.main()
