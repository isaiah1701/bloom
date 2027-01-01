import json
import tempfile
import unittest
from pathlib import Path
import httpx
from fastapi.testclient import TestClient
from app.config import Settings
from app.main import create_app
from app.coach import OpenAICoach

class APITests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.requests = []
        self.settings = Settings(openai_api_key="fake-provider-key", dev_token="test-token",
                                 quota_db=str(Path(self.temp.name) / "quota.db"), max_requests_per_day=2)
        def fake(req: httpx.Request):
            self.requests.append(json.loads(req.content))
            self.assertEqual(req.headers["Authorization"], "Bearer fake-provider-key")
            return httpx.Response(200, json={"output": [{"type":"message","content":[{"type":"output_text","text":"Take one small step today."}]}]})
        provider = OpenAICoach(self.settings, transport=httpx.MockTransport(fake))
        self.client = TestClient(create_app(self.settings, provider))
        self.headers = {"Authorization": "Bearer test-token"}
    def tearDown(self):
        self.client.close()
        self.temp.cleanup()
    def test_health_unconfigured(self):
        self.assertEqual(TestClient(create_app(Settings())).get("/health").json(), {"status":"ok","ai_configured":False})
    def test_auth(self):
        self.assertEqual(self.client.post("/v1/coach",json={"message":"Hi"}).status_code, 401)
        self.assertEqual(len(self.requests),0)
    def test_coach_and_privacy(self):
        result=self.client.post("/v1/coach",json={"message":"Help me plan next week"},headers=self.headers)
        self.assertEqual(result.status_code,200)
        self.assertEqual(result.json()["source"],"openai")
        self.assertFalse(self.requests[0]["store"])
        self.assertEqual(self.requests[0]["max_output_tokens"],650)
        self.assertEqual(json.loads(self.requests[0]["input"])["context"]["journal"],[])
    def test_recap_and_quota(self):
        for _ in range(2):
            self.assertEqual(self.client.post("/v1/recap", json={"period_label":"1–7 Jan","context":{}},headers=self.headers).status_code,200)
        self.assertEqual(self.client.post("/v1/coach",json={"message":"Hi"},headers=self.headers).status_code,429)
    def test_invalid_request(self):
        self.assertEqual(self.client.post("/v1/coach",json={"message":""},headers=self.headers).status_code,422)
        self.assertEqual(len(self.requests),0)
    def test_provider_failure_is_generic(self):
        def failure(req): return httpx.Response(500,json={"error":"private data"})
        app=create_app(self.settings,OpenAICoach(self.settings,httpx.MockTransport(failure)))
        with TestClient(app) as client:
            res=client.post("/v1/coach",json={"message":"Hi"},headers=self.headers)
            self.assertEqual(res.status_code,502)
            self.assertNotIn("private data",res.text)

if __name__ == "__main__":
    unittest.main()
