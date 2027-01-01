from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field

class GoalSnapshot(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=100)
    category: str = Field(min_length=1, max_length=40)
    actual: float = Field(ge=0, le=1_000_000)
    planned: float = Field(ge=0, le=1_000_000)
    expected: float = Field(ge=0, le=1_000_000)
    unit: str = Field(max_length=24)
    status: Literal["on_track", "behind", "reset", "not_due"]

class CoachingContext(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["islamic", "general"] = "general"
    tone: Literal["gentle", "balanced", "direct"] = "gentle"
    goals: list[GoalSnapshot] = Field(default_factory=list, max_length=20)
    # These optional fields must only be sent following an explicit user opt-in.
    journal: list[Annotated[str, Field(max_length=1000)]] = Field(default_factory=list, max_length=7)

class ConversationMessage(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=1500)

class CoachRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    message: str = Field(min_length=1, max_length=1500)
    history: list[ConversationMessage] = Field(default_factory=list, max_length=6)
    context: CoachingContext = Field(default_factory=CoachingContext)

class RecapRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    period_label: str = Field(min_length=1, max_length=80)
    context: CoachingContext = Field(default_factory=CoachingContext)

class AIResponse(BaseModel):
    text: str
    model: str
    source: Literal["openai"] = "openai"
