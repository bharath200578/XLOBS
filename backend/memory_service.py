import logging
from contextlib import contextmanager
import os
from typing import Any
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

_HINDSIGHT_API_KEY = os.getenv("HINDSIGHT_API_KEY")
_HINDSIGHT_BASE_URL = os.getenv("HINDSIGHT_BASE_URL") or "https://api.hindsight.ai"
_HINDSIGHT_BANK_ID = os.getenv("HINDSIGHT_BANK_ID", "retrace-deccanbites")

# Normal token/retrieval budget (not "low")
DEFAULT_RECALL_LIMIT = 5
DEFAULT_REFLECT_BUDGET = "mid"

def _get_client() -> Hindsight:
    # Each synchronous FastAPI worker must own its own aiohttp session.
    return Hindsight(base_url=_HINDSIGHT_BASE_URL, api_key=_HINDSIGHT_API_KEY, timeout=60)


@contextmanager
def _session():
    try:
        with _get_client() as client:
            yield client
    except Exception as exc:
        # Avoid exposing response bodies, API keys or customer data in logs.
        status = getattr(exc, "status", None)
        detail = "unknown"
        for hint in ("event loop", "different loop", "timeout context", "session is closed", "timed out"):
            if hint in str(exc).lower():
                detail = hint
                break
        logging.warning("Hindsight SDK error=%s status=%s hint=%s", type(exc).__name__, status, detail)
        raise


def _format_experience(content: str, metadata: dict[str, Any] | None = None) -> str:
    if not metadata:
        return content.strip()

    parts = [content.strip()]
    details = []
    for key in ("incident_id", "business", "date", "outcome", "confirmed"):
        if key in metadata and metadata[key] is not None:
            details.append(f"{key}={metadata[key]}")

    for key, value in metadata.items():
        if (
            key not in {"incident_id", "business", "date", "outcome", "confirmed"}
            and value is not None
        ):
            details.append(f"{key}={value}")

    if details:
        parts.append(" | ".join(details))

    return " — ".join(parts)


def save_memory(
    content: str, metadata: dict[str, Any] | None = None, document_id=None
) -> bool:
    """Save a confirmed business experience to Hindsight."""
    if not content or not content.strip():
        return False

    with _session() as client:
        formatted_text = _format_experience(content, metadata)
        result = client.retain(
            bank_id=_HINDSIGHT_BANK_ID,
            content=formatted_text,
            document_id=document_id,
        )
    return result.success


def recall_memory(
    query: str, limit: int = DEFAULT_RECALL_LIMIT
) -> list[dict[str, Any]]:
    """Recall relevant past business experiences from Hindsight."""
    if not query or not query.strip() or limit <= 0:
        return []

    with _session() as client:
        response = client.recall(
            bank_id=_HINDSIGHT_BANK_ID,
            query=query.strip(),
        )

    raw_results = getattr(response, "results", None) or []
    memories: list[dict[str, Any]] = []

    for item in raw_results[:limit]:
        text = getattr(item, "text", None)
        if text is None and isinstance(item, dict):
            text = item.get("text") or item.get("content")
        if text:
            memories.append({"content": str(text)})

    return memories


def reflect_memory(query: str, budget: str = DEFAULT_REFLECT_BUDGET) -> str:
    """Synthesize lessons across stored Hindsight memories using normal budget."""
    if not query or not query.strip():
        return ""

    with _session() as client:
        try:
            response = client.reflect(
                bank_id=_HINDSIGHT_BANK_ID,
                query=query.strip(),
                budget=budget,
            )
        except TypeError:
            # Fallback if the installed SDK version does not take `budget`
            response = client.reflect(
                bank_id=_HINDSIGHT_BANK_ID,
                query=query.strip(),
            )

    text = getattr(response, "text", None)
    if text is None and isinstance(response, dict):
        text = response.get("text") or response.get("response")
    return str(text) if text else str(response)
