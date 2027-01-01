"""A tiny persistent global spending guard for local/demo deployments."""
from datetime import datetime, timezone
import sqlite3
from pathlib import Path

class DailyQuota:
    def __init__(self, path: str, limit: int):
        self.path, self.limit = path, limit

    def reserve(self) -> bool:
        day = datetime.now(timezone.utc).date().isoformat()
        Path(self.path).parent.mkdir(parents=True, exist_ok=True)
        with sqlite3.connect(self.path, timeout=10, isolation_level=None) as db:
            db.execute("CREATE TABLE IF NOT EXISTS daily_quota (day TEXT PRIMARY KEY, count INTEGER NOT NULL)")
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT count FROM daily_quota WHERE day=?", (day,)).fetchone()
            count = row[0] if row else 0
            if count >= self.limit:
                db.execute("ROLLBACK")
                return False
            db.execute(
                "INSERT INTO daily_quota(day,count) VALUES (?,1) "
                "ON CONFLICT(day) DO UPDATE SET count=count+1",
                (day,),
            )
            db.execute("DELETE FROM daily_quota WHERE day < date(?, '-31 days')", (day,))
            db.execute("COMMIT")
            return True
