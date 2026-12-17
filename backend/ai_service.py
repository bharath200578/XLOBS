import json
import os
import re
from typing import Any
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

_GROQ_API_KEY = os.getenv("GROQ_API_KEY")
_GROQ_MODEL = os.getenv("GROQ_MODEL")

_client: Groq | None = None


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=_GROQ_API_KEY)
    return _client


def ask_ai(system_prompt: str, user_prompt: str, temperature: float = 0.2) -> str:
    """Send a prompt to Groq and return the text response."""
    client = _get_client()
    response = client.chat.completions.create(
        model=_GROQ_MODEL,
        temperature=temperature,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )
    return response.choices[0].message.content or ""


def _parse_json_response(raw_text: str, fallback: Any) -> Any:
    """Safely extract JSON from an LLM response."""
    cleaned = raw_text.strip()
    match = re.search(r"```(?:json)?\s*(.*?)\s*```", cleaned, re.DOTALL)
    if match:
        cleaned = match.group(1).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return fallback


def extract_business_data(decision_text: str) -> dict[str, Any]:
    """Extract structured operational numbers and context from a decision description."""
    system_prompt = (
        "You extract structured operational facts from a restaurant business decision. "
        "Return ONLY valid JSON with these keys:\n"
        '{"event_type": str, "expected_orders": int|null, "kitchen_capacity": int|null, '
        '"delivery_capacity": int|null, "inventory_capacity": int|null, '
        '"constraints": [str], "notes": str}\n'
        "Use null for any number not explicitly mentioned. Never invent numbers."
    )
    raw = ask_ai(system_prompt, decision_text, temperature=0.0)
    fallback = {
        "event_type": "unknown",
        "expected_orders": None,
        "kitchen_capacity": None,
        "delivery_capacity": None,
        "inventory_capacity": None,
        "constraints": [],
        "notes": decision_text,
    }
    parsed = _parse_json_response(raw, fallback)
    return parsed if isinstance(parsed, dict) else fallback


def _build_evidence_from_memories(memories: list[dict[str, Any]]) -> list[dict[str, str]]:
    """Build clean historical_evidence items directly from retrieved memories."""
    evidence: list[dict[str, str]] = []
    for idx, mem in enumerate(memories, start=1):
        content = str(mem.get("content", "")).strip()
        if not content:
            continue
        id_match = re.search(r"\bINC-[A-Za-z0-9_-]+\b", content)
        incident_id = id_match.group(0) if id_match else f"MEM-{idx:03d}"
        evidence.append({
            "incident_id": incident_id,
            "lesson": content,
        })
    return evidence


def generate_recommendations(
    decision_text: str,
    extracted_data: dict[str, Any],
    memories: list[dict[str, Any]] | None = None,
    reflection: str = "",
) -> dict[str, Any]:
    """Generate a pre-mortem risk analysis and actionable recommendations."""
    memories = memories or []
    memory_block = (
        "\n".join(f"- {m.get('content', '')}" for m in memories if m.get("content"))
        if memories
        else "No relevant historical memories retrieved."
    )
    reflection_block = reflection.strip() if reflection else "None."

    system_prompt = (
        "You are RETRACE AI, a restaurant decision pre-mortem analyst. "
        "Identify how the proposed decision could fail and suggest practical preventive actions. "
        "Treat AI-generated scenarios as possible risks, not proven events. "
        "Never fabricate incident IDs, dates, losses, or historical facts. "
        "If no historical memories are provided, return an empty list for historical_evidence.\n\n"
        "Return ONLY valid JSON with this exact structure:\n"
        "{\n"
        '  "risk_level": "LOW" | "MEDIUM" | "HIGH",\n'
        '  "summary": "short plain-English summary",\n'
        '  "historical_evidence": [{"incident_id": "string", "lesson": "string"}],\n'
        '  "recommendations": ["string", "string"]\n'
        "}"
    )

    user_prompt = (
        f"Proposed Decision:\n{decision_text}\n\n"
        f"Extracted Operational Data:\n{json.dumps(extracted_data, indent=2)}\n\n"
        f"Retrieved Historical Memories:\n{memory_block}\n\n"
        f"Memory Reflection:\n{reflection_block}"
    )

    raw = ask_ai(system_prompt, user_prompt, temperature=0.2)
    fallback: dict[str, Any] = {
        "risk_level": "MEDIUM",
        "summary": "Analysis completed, but structured parsing failed.",
        "historical_evidence": _build_evidence_from_memories(memories) if memories else [],
        "recommendations": [raw.strip()] if raw.strip() else [],
    }

    parsed = _parse_json_response(raw, fallback)
    if not isinstance(parsed, dict):
        return fallback

    if not memories:
        parsed["historical_evidence"] = []
    else:
        existing_evidence = parsed.get("historical_evidence")
        if not isinstance(existing_evidence, list) or len(existing_evidence) == 0:
            parsed["historical_evidence"] = _build_evidence_from_memories(memories)

    if not isinstance(parsed.get("recommendations"), list):
        parsed["recommendations"] = fallback["recommendations"]

    if not parsed.get("risk_level"):
        parsed["risk_level"] = "MEDIUM"

    if not parsed.get("summary"):
        parsed["summary"] = fallback["summary"]

    return parsed
