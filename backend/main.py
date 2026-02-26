from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager
from semantic_engine import semantic_similarity_check
from database import (
    check_disallowed_words,
    save_application,
    is_already_applied,
)
from aho_corasick import aho_corasick_engine, affix_engine
from similarity_engine import run_full_similarity
from ai_checker import ai_check_title
from conflict_map import build_conflict_map

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Building Aho-Corasick engines...")
    aho_corasick_engine.build_from_db()
    affix_engine.build_from_db()
    print("✅ All engines ready!")
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TitleRequest(BaseModel):
    title: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/verify")
async def verify_title(req: TitleRequest):
    title = req.title.strip()
    rejection_reasons = []
    all_checks = {}

    # 1. AHO-CORASICK: Disallowed words
    bad_words = aho_corasick_engine.search(title)
    all_checks['disallowed_words'] = bad_words
    if bad_words:
        rejection_reasons.append(f"Contains disallowed words: {bad_words}")

    # 2. AHO-CORASICK: Prefix/Suffix
    bad_affixes = affix_engine.check(title)
    all_checks['bad_affixes'] = bad_affixes
    if bad_affixes:
        rejection_reasons.extend(bad_affixes)

    # 3. FUZZY + PHONETIC: Similarity
    similarity_result = run_full_similarity(title)
    max_score = similarity_result['max_score']
    all_checks['similar_titles'] = similarity_result['matches'][:5]
    if similarity_result['matches']:
        top = similarity_result['matches'][0]
        if top['final_score'] > 0.75:
            rejection_reasons.append(
                f"Too similar to '{top['title']}' (score: {round(top['final_score']*100)}%)"
            )

    # 4. HISTORICAL: Already applied
    already = is_already_applied(title)
    all_checks['already_applied'] = already
    if already:
        rejection_reasons.append("Title already submitted before")

    # 5. AI: Semantic + Multilingual + Conceptual
    ai_result = None
    try:
        ai_result = ai_check_title(title)
        all_checks['ai_analysis'] = ai_result

        if ai_result['semantic_similar_titles']:
            rejection_reasons.append(
                f"Semantically similar to: {ai_result['semantic_similar_titles'][:2]}"
            )
            max_score = max(max_score, ai_result['overall_ai_similarity_score'])

        if ai_result['multilingual_matches']:
            rejection_reasons.append(
                f"Same meaning in another language as: {ai_result['multilingual_matches'][:2]}"
            )

        if ai_result['conceptual_matches']:
            rejection_reasons.append(
                f"Same conceptual theme as: {ai_result['conceptual_matches'][:2]}"
            )

        if ai_result['is_combination']:
            rejection_reasons.append(
                f"Combination of: {ai_result['combination_parts']}"
            )

        if ai_result['has_periodicity_addition']:
            rejection_reasons.append(
                f"Periodicity added to existing title: '{ai_result['periodicity_base_title']}'"
            )

    except Exception as e:
        print(f"⚠️ AI check failed: {e}")

    # 6. SEMANTIC: MiniLM Multilingual Check
    try:
        semantic_result = semantic_similarity_check(title)
        all_checks['semantic_analysis'] = semantic_result
        if semantic_result['is_semantically_similar']:
            max_score = max(max_score, semantic_result['max_semantic_score'])
            top = semantic_result['matches'][0]
            rejection_reasons.append(
                f"Semantically similar to '{top['title']}' "
                f"(semantic score: {round(top['semantic_score']*100)}%)"
            )
    except Exception as e:
        print(f"⚠️ Semantic check failed: {e}")
        
    # ── 7. WORD-LEVEL SEMANTIC CHECK ──────────────────
    try:
        from semantic_engine import semantic_word_level_check
        word_result = semantic_word_level_check(title)
        all_checks['word_level_semantic'] = word_result
        if word_result['is_word_similar']:
            max_score = max(max_score, word_result['max_word_score'])
            top = word_result['matches'][0]
            rejection_reasons.append(
                f"Core word semantically similar to '{top['title']}' "
                f"— matched words: {', '.join(top['matched_words'][:3])}"
            )
    except Exception as e:
        print(f"⚠️ Word-level semantic check failed: {e}")

    # FINAL VERDICT
    verification_probability = max(0, round((1 - max_score) * 100, 1))
    approved = len(rejection_reasons) == 0

    save_application(title, "approved" if approved else "rejected")

    return {
        "title": title,
        "approved": approved,
        "verification_probability": f"{verification_probability}%",
        "max_similarity_score": f"{round(max_score * 100, 1)}%",
        "rejection_reasons": rejection_reasons,
        "detailed_checks": all_checks
    }


@app.post("/conflict-map")
async def conflict_map(req: TitleRequest):
    """
    Returns a "conflict ancestry" view for judges/officials:
    clusters of similar titles with an inferred root + a timeline dataset.
    """
    title = req.title.strip()
    similarity_result = run_full_similarity(title)
    return build_conflict_map(title, similarity_result)