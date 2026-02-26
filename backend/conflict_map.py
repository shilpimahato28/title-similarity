from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

from database import get_pending_applications_by_keywords, get_titles_by_codes


COMMON_AFFIXES = {
    "times", "news", "samachar", "khabar", "varta", "patrika",
    "jagran", "prabhat", "suprabhat", "dainik", "daily", "weekly",
    "the", "india", "national", "rashtriya", "jan", "lok",
    "express", "herald", "chronicle", "tribune", "gazette",
    "sandesh", "darpan", "awaz", "awaaz", "voice", "mail",
}


def _strip_affixes(title: str) -> str:
    words = [w for w in title.lower().split() if w]
    while words and words[0] in COMMON_AFFIXES:
        words.pop(0)
    while words and words[-1] in COMMON_AFFIXES:
        words.pop()
    return " ".join(words) if words else title.lower()


def _as_int(value: Any) -> Optional[int]:
    if value is None:
        return None
    try:
        s = str(value).strip().replace(",", "")
        return int(float(s))
    except Exception:
        return None


@dataclass(frozen=True)
class _Match:
    title: str
    title_code: Optional[str]
    final_score: float
    core: str


def build_conflict_map(new_title: str, similarity_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Turn similarity matches into a "conflict ancestry" graph + a timeline.

    Uses:
    - existing titles metadata (register_serial_no as a proxy for time)
    - pending_applications (history of attempts) when available
    """
    matches_raw = similarity_result.get("matches") or []
    matches: List[_Match] = []
    for m in matches_raw[:30]:
        title = (m.get("title") or "").strip()
        if not title:
            continue
        matches.append(
            _Match(
                title=title,
                title_code=m.get("title_code"),
                final_score=float(m.get("final_score") or 0.0),
                core=_strip_affixes(title),
            )
        )

    # Cluster by "core" word(s)
    clusters: Dict[str, List[_Match]] = {}
    for m in matches:
        clusters.setdefault(m.core, []).append(m)

    # Fetch metadata for matched titles (register_serial_no used for timeline ordering)
    codes = [m.title_code for m in matches if m.title_code]
    meta_by_code = get_titles_by_codes(codes) if codes else {}

    cluster_payload: List[Dict[str, Any]] = []
    timeline_points: List[Dict[str, Any]] = []

    # Add the new title as a "now" point (after the latest serial number we see)
    serials = [
        _as_int(meta_by_code.get(c, {}).get("register_serial_no"))
        for c in meta_by_code.keys()
    ]
    serials = [s for s in serials if s is not None]
    new_t = (max(serials) + 1) if serials else 0
    timeline_points.append(
        {
            "t": new_t,
            "kind": "new_submission",
            "title": new_title,
            "status": "pending",
            "core": _strip_affixes(new_title),
        }
    )

    # Add recent attempts from pending_applications that look related (keyword search on core tokens)
    new_core_words = [w for w in _strip_affixes(new_title).split() if len(w) >= 3]
    history = get_pending_applications_by_keywords(new_core_words, limit=30) if new_core_words else []
    for h in history:
        timeline_points.append(
            {
                "t": new_t,  # if no timestamps exist, place around "now"
                "kind": "attempt",
                "title": h.get("title"),
                "status": h.get("status"),
                "core": _strip_affixes(h.get("title") or ""),
            }
        )

    # For each cluster, pick an "ancestor" as the earliest register_serial_no (lowest serial)
    for core, items in sorted(clusters.items(), key=lambda kv: (-max(i.final_score for i in kv[1]), kv[0])):
        enriched: List[Tuple[_Match, Dict[str, Any]]] = []
        for it in items:
            meta = meta_by_code.get(it.title_code or "", {})
            enriched.append((it, meta))
        ancestor = None
        ancestor_serial = None
        for it, meta in enriched:
            s = _as_int(meta.get("register_serial_no"))
            if s is None:
                continue
            if ancestor_serial is None or s < ancestor_serial:
                ancestor_serial = s
                ancestor = (it, meta)

        # If no serials exist, fallback to top-score as "ancestor"
        if ancestor is None and enriched:
            ancestor = max(enriched, key=lambda x: x[0].final_score)

        ancestor_payload = None
        if ancestor:
            a_it, a_meta = ancestor
            ancestor_payload = {
                "title": a_it.title,
                "title_code": a_it.title_code,
                "register_serial_no": a_meta.get("register_serial_no"),
                "regn_no": a_meta.get("regn_no"),
                "owner_name": a_meta.get("owner_name"),
                "state": a_meta.get("state"),
                "city": a_meta.get("city"),
            }

        # Add cluster timeline points (existing titles)
        for it, meta in enriched:
            timeline_points.append(
                {
                    "t": _as_int(meta.get("register_serial_no")) or 0,
                    "kind": "registered_title",
                    "title": it.title,
                    "status": "registered",
                    "score": it.final_score,
                    "core": core,
                    "title_code": it.title_code,
                    "state": meta.get("state"),
                    "city": meta.get("city"),
                }
            )

        cluster_payload.append(
            {
                "core": core,
                "ancestor": ancestor_payload,
                "items": [
                    {
                        "title": it.title,
                        "title_code": it.title_code,
                        "final_score": it.final_score,
                        "register_serial_no": meta.get("register_serial_no"),
                        "state": meta.get("state"),
                        "city": meta.get("city"),
                    }
                    for it, meta in sorted(enriched, key=lambda x: x[0].final_score, reverse=True)
                ],
            }
        )

    # Sort timeline by "t"
    timeline_points.sort(key=lambda p: (p.get("t") is None, p.get("t", 0)))

    return {
        "new_title": new_title,
        "clusters": cluster_payload[:6],  # keep UI focused
        "timeline": timeline_points[:80],
        "notes": [
            "register_serial_no is used as a proxy for time (older registrations have smaller serial numbers).",
            "pending_applications history is included when available; if timestamps are missing, attempts are placed near 'now'.",
        ],
    }

