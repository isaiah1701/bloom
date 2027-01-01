from dataclasses import dataclass
import os

@dataclass(frozen=True)
class Settings:
    openai_api_key: str = ""
    openai_model: str = "gpt-6-luna"
    dev_token: str = ""
    quota_db: str = "bloom_quota.sqlite3"
    max_requests_per_day: int = 100
    cors_origins: tuple[str, ...] = ("http://localhost:8081", "http://localhost:19006")

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            openai_api_key=os.environ.get("OPENAI_API_KEY", ""),
            openai_model=os.environ.get("OPENAI_MODEL", "gpt-6-luna"),
            dev_token=os.environ.get("BLOOM_DEV_TOKEN", ""),
            quota_db=os.environ.get("BLOOM_QUOTA_DB", "bloom_quota.sqlite3"),
            max_requests_per_day=max(1, int(os.environ.get("BLOOM_MAX_REQUESTS_PER_DAY", "100"))),
            cors_origins=tuple(
                x.strip() for x in os.environ.get(
                    "BLOOM_CORS_ORIGINS", "http://localhost:8081,http://localhost:19006"
                ).split(",") if x.strip()
            ),
        )
