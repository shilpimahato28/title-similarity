from database import get_connection
import psycopg2.extras
from phonetic_engine import phonetic_engine, fuzzy_engine

def get_all_titles_with_codes():
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT title, title_code, state, city, periodicity, soundex_code, metaphone_code FROM titles")
    results = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in results]

def run_full_similarity(new_title: str) -> dict:
    all_titles = get_all_titles_with_codes()
    matches = []

    for existing in all_titles:
        etitle = existing['title']
        fuzzy_score    = fuzzy_engine.combined_score(new_title, etitle)
        phonetic_score = phonetic_engine.word_by_word_phonetic(new_title, etitle)
        final_score    = round(0.6 * fuzzy_score + 0.4 * phonetic_score, 3)

        if final_score > 0.4:
            matches.append({
                "title": etitle,
                "title_code": existing['title_code'],
                "state": existing['state'],
                "city": existing['city'],
                "fuzzy_score": fuzzy_score,
                "phonetic_score": phonetic_score,
                "final_score": final_score
            })

    matches.sort(key=lambda x: x['final_score'], reverse=True)

    return {
        "matches": matches[:10],
        "max_score": matches[0]['final_score'] if matches else 0.0
    }