import json
from app.config import settings


def generate_llm_response(system_prompt: str, user_prompt: str):
    if not settings.groq_api_key or not settings.groq_model:
        raise RuntimeError("Groq is not configured")
    from groq import Groq
    client = Groq(api_key=settings.groq_api_key, timeout=settings.ai_timeout)
    response = client.chat.completions.create(model=settings.groq_model, messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}], temperature=0.2, max_completion_tokens=150)
    return response.choices[0].message.content
