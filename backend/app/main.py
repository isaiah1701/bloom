import secrets
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .config import Settings
from .coach import OpenAICoach, ProviderError
from .quota import DailyQuota
from .schemas import AIResponse, CoachRequest, RecapRequest

def create_app(settings: Settings | None = None, coach: OpenAICoach | None = None) -> FastAPI:
    config = settings or Settings.from_env()
    provider = coach or OpenAICoach(config)
    quota = DailyQuota(config.quota_db, config.max_requests_per_day)
    app = FastAPI(title="Bloom AI", version="0.1.0", description="Personal coaching and weekly reflections")
    app.add_middleware(
        CORSMiddleware, allow_origins=list(config.cors_origins),
        allow_methods=["GET", "POST"], allow_headers=["Content-Type", "Authorization"],
    )

    def authorize(authorization: str | None = Header(default=None)) -> None:
        # A shared development token is NOT production end-user authentication.
        # Require it whenever paid provider calls are enabled.
        if not config.openai_api_key or not config.dev_token:
            raise HTTPException(503, "AI is not configured. Set OPENAI_API_KEY and BLOOM_DEV_TOKEN on the server.")
        expected = "Bearer " + config.dev_token
        if not authorization or not secrets.compare_digest(authorization, expected):
            raise HTTPException(401, "Invalid development access token")

    def reserve_quota() -> None:
        if not quota.reserve():
            raise HTTPException(429, "Today's AI request budget has been reached")

    @app.get("/health")
    async def health():
        return {"status": "ok", "ai_configured": bool(config.openai_api_key and config.dev_token)}

    @app.post("/v1/coach", response_model=AIResponse, dependencies=[Depends(authorize)])
    async def coach_route(request: CoachRequest):
        reserve_quota()
        try:
            return AIResponse(text=await provider.chat(request), model=config.openai_model)
        except ProviderError as exc:
            raise HTTPException(502, "The AI companion is temporarily unavailable. Try again later.") from exc

    @app.post("/v1/recap", response_model=AIResponse, dependencies=[Depends(authorize)])
    async def recap_route(request: RecapRequest):
        reserve_quota()
        try:
            return AIResponse(text=await provider.recap(request), model=config.openai_model)
        except ProviderError as exc:
            raise HTTPException(502, "The AI recap is temporarily unavailable. Try again later.") from exc

    return app

app = create_app()
