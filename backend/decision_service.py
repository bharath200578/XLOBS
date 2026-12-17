from typing import Any
from ai_service import ask_ai, extract_business_data, generate_recommendations
from memory_service import recall_memory, reflect_memory, save_memory


def analyze_with_memory(decision_text: str) -> dict[str, Any]:
    """Analyze a proposed decision using Hindsight memory recall and reflection."""
    extracted = extract_business_data(decision_text)
    memories = recall_memory(decision_text, limit=5)
    reflection = reflect_memory(
        f"Based on past DeccanBites experiences, what operational risks and lessons apply to: {decision_text}",
        budget="mid",
    ) if memories else ""

    result = generate_recommendations(
        decision_text=decision_text,
        extracted_data=extracted,
        memories=memories,
        reflection=reflection,
    )
    result["memory_used"] = True
    result["extracted_data"] = extracted
    return result


def analyze_without_memory(decision_text: str) -> dict[str, Any]:
    """Analyze a proposed decision without retrieving Hindsight memories."""
    extracted = extract_business_data(decision_text)
    result = generate_recommendations(
        decision_text=decision_text,
        extracted_data=extracted,
        memories=[],
        reflection="",
    )
    result["memory_used"] = False
    result["historical_evidence"] = []
    result["extracted_data"] = extracted
    return result


def analyze_decision(decision_text: str, use_memory: bool = True) -> dict[str, Any]:
    """Main backend handoff function for Member 2."""
    if use_memory:
        return analyze_with_memory(decision_text)
    return analyze_without_memory(decision_text)


def learn_from_outcome(
    decision_text: str,
    actual_outcome: str,
    confirmed: bool = True,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Summarize a confirmed real-world outcome and store the new lesson in Hindsight."""
    if not confirmed:
        return {
            "saved": False,
            "lesson": "",
            "reason": "Outcome is not confirmed; only confirmed outcomes are saved to memory.",
        }

    system_prompt = (
        "Summarize a confirmed restaurant decision outcome into one clear, factual lesson "
        "for future operational decisions. Do not invent facts or numbers not present in the input."
    )
    user_prompt = (
        f"Decision:\n{decision_text}\n\n"
        f"Confirmed Actual Outcome:\n{actual_outcome}"
    )
    lesson = ask_ai(system_prompt, user_prompt, temperature=0.1).strip()

    record_metadata = dict(metadata or {})
    record_metadata.setdefault("business", "DeccanBites")
    record_metadata["confirmed"] = True

    memory_text = f"Decision: {decision_text} | Actual Outcome: {actual_outcome} | Lesson: {lesson}"
    saved = save_memory(memory_text, metadata=record_metadata)

    return {
        "saved": saved,
        "lesson": lesson,
        "metadata": record_metadata,
    }
