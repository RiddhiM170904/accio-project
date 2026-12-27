import json
from app.llm_client import generate_llm_response

PROMPT = """Generate one short cricket commentary sentence from only the supplied structured data. Never invent player names, statistics or match context. Mention wickets only when wicket is true. Keep it under 25 words."""


def fallback(data: dict) -> str:
    ball = data["ball"]
    if ball["wicket"]:
        return f"Wicket! A wicket falls on delivery {ball['over'] + 1}.{ball['ball']}."
    if ball["extras"]:
        return f"An extra run is added to the total."
    if ball["runs"] == 0:
        return "A dot ball. No runs scored from the delivery."
    return f"{ball['runs']} run{'s' if ball['runs'] != 1 else ''} scored from the delivery."


def generate_commentary(data: dict) -> str:
    try:
        result = generate_llm_response(PROMPT, json.dumps(data)).strip().strip('"')
        if result and len(result) <= 250:
            return result
    except Exception:
        pass
    return fallback(data)
