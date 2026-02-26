from typing import Any, Dict, List


def ai_check_title(new_title: str) -> Dict[str, Any]:
    """
    Stub AI checker used by the backend.

    This is a lightweight, deterministic implementation that returns the JSON
    structure expected by `main.py`. It does NOT call any external AI service,
    but keeps the shape of the response stable so the rest of the pipeline works.
    """

    # In a real version, you would:
    # - Call an LLM / external service with a rich prompt
    # - Parse its JSON output
    # - Populate the fields below

    semantic_similar_titles: List[str] = []
    multilingual_matches: List[str] = []
    conceptual_matches: List[str] = []
    is_combination = False
    combination_parts: List[str] = []
    has_periodicity_addition = False
    periodicity_base_title = None
    overall_ai_similarity_score = 0.0
    rejection_reasons: List[str] = []

    recommendation = "APPROVE"

    return {
        "semantic_similar_titles": semantic_similar_titles,
        "multilingual_matches": multilingual_matches,
        "conceptual_matches": conceptual_matches,
        "is_combination": is_combination,
        "combination_parts": combination_parts,
        "has_periodicity_addition": has_periodicity_addition,
        "periodicity_base_title": periodicity_base_title,
        "overall_ai_similarity_score": overall_ai_similarity_score,
        "recommendation": recommendation,
        "rejection_reasons": rejection_reasons,
    }

