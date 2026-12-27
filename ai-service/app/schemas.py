from typing import Optional
from pydantic import BaseModel, Field


class ModerationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class ModerationResponse(BaseModel):
    allowed: bool
    reason: Optional[str] = None


class BallData(BaseModel):
    match_id: str
    innings: int
    over: int
    ball: int
    runs: int
    extras: int
    wicket: bool
    wicket_type: Optional[str] = None
    legal_delivery: bool = True


class CommentaryRequest(BaseModel):
    ball: BallData
    total_runs: int = Field(ge=0)
    total_wickets: int = Field(ge=0)
    overs: str
    run_rate: float = Field(ge=0)


class CommentaryResponse(BaseModel):
    commentary: str


class AnswerRequest(BaseModel):
    question: str = Field(min_length=2, max_length=500)
    intent: str
    context: dict


class AnswerResponse(BaseModel):
    answer: str
