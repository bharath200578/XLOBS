import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

_GROQ_API_KEY = os.getenv("GROQ_API_KEY")
_GROQ_MODEL = os.getenv("GROQ_MODEL") or "openai/gpt-oss-120b"

_client: Groq | None = None


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=_GROQ_API_KEY, timeout=25, max_retries=0)
    return _client


def ask_ai(system_prompt: str, user_prompt: str, temperature: float = 0.2) -> str:
    """Send a prompt to Groq and return the text response."""
    client = _get_client()
    response = client.chat.completions.create(
        model=_GROQ_MODEL,
        temperature=temperature,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )
    return response.choices[0].message.content or ""
