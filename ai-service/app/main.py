from fastapi import Depends, FastAPI, Header, HTTPException
from app.commentary import generate_commentary
from app.config import settings
from app.moderation import moderate_message
from app.schemas import AnswerRequest, AnswerResponse, CommentaryRequest, CommentaryResponse, ModerationRequest, ModerationResponse

app = FastAPI(title="Krikbuzz AI Service")


def verify_token(authorization: str | None = Header(default=None)):
    if settings.ai_service_token and authorization != f"Bearer {settings.ai_service_token}":
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/moderate", response_model=ModerationResponse)
def moderate(request: ModerationRequest, _: None = Depends(verify_token)):
    return moderate_message(request.text)


@app.post("/commentary", response_model=CommentaryResponse)
def commentary(request: CommentaryRequest, _: None = Depends(verify_token)):
    return {"commentary": generate_commentary(request.model_dump())}


@app.post("/answer", response_model=AnswerResponse)
def answer(request: AnswerRequest, _: None = Depends(verify_token)):
    # The Node service already has a deterministic grounded fallback. This endpoint
    # is intentionally conservative when no external LLM is configured.
    context = request.context
    if request.intent == "TOTAL_RUNS":
        return {"answer": f"The team has scored {context.get('totalRuns', 0)} runs."}
    if request.intent == "TOTAL_WICKETS":
        return {"answer": f"{context.get('wickets', 0)} wickets have fallen."}
    if request.intent == "CURRENT_OVERS":
        return {"answer": f"{context.get('overs', '0.0')} overs have been completed."}
    return {"answer": "I do not have enough match data to answer that yet."}
