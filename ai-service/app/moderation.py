import json
import re
from app.llm_client import generate_llm_response

MODERATION_PROMPT = """Classify this cricket fan message. Block threats, targeted harassment, hate speech, slurs and sexual abuse. Allow normal cricket discussion and banter. Return only JSON with allowed boolean and optional reason."""
BLOCKED = re.compile(r"(?:kill|threaten|die|racist|nigger|rape|fag|cunt|whore)", re.I)


def moderate_message(text: str):
    if BLOCKED.search(text):
        return {"allowed": False, "reason": "abusive_content"}
    try:
        data = json.loads(generate_llm_response(MODERATION_PROMPT, json.dumps({"message": text})))
        return {"allowed": bool(data["allowed"]), "reason": str(data.get("reason") or "abusive_content")[:80] if not data["allowed"] else None}
    except Exception:
        return {"allowed": True, "reason": None}
