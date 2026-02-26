import psycopg2
import psycopg2.extras

DB_CONFIG = {
    "host": "localhost",
    "database": "titles_db",
    "user": "postgres",
    "password": "Shilpi28",
    "port": 5432
}

def get_connection():
    return psycopg2.connect(**DB_CONFIG)

def get_all_titles_with_codes():
    """
    Fetch core title metadata used by the similarity engines.
    Returns a list of dicts with keys: title, title_code, state, city.
    """
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT title, title_code, state, city
        FROM titles
    """)
    results = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in results]

def get_titles_by_codes(title_codes):
    """
    Fetch richer metadata for a list of title_codes.
    Returns: {title_code: { ...columns... }}
    """
    if not title_codes:
        return {}

    # De-dupe while preserving order
    seen = set()
    codes = []
    for c in title_codes:
        if not c or c in seen:
            continue
        seen.add(c)
        codes.append(c)

    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        """
        SELECT title_code, title, state, city, owner_name, regn_no, register_serial_no, periodicity
        FROM titles
        WHERE title_code = ANY(%s)
        """,
        (codes,),
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return {r["title_code"]: dict(r) for r in rows}


def get_pending_applications_by_keywords(keywords, limit: int = 30):
    """
    Best-effort fetch of recent pending_applications rows that contain any keyword.
    Works even if the table has only (title, status) columns.
    """
    keywords = [k.strip().lower() for k in (keywords or []) if k and k.strip()]
    if not keywords:
        return []

    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    # Check what columns exist (id / created_at / submitted_at etc.)
    cur.execute(
        """
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'pending_applications'
        """,
    )
    cols = {r["column_name"] for r in cur.fetchall()}

    select_cols = ["title", "status"]
    order_by = None
    for candidate in ["created_at", "submitted_at", "timestamp", "id"]:
        if candidate in cols:
            select_cols.append(candidate)
            order_by = candidate
            break

    where_parts = []
    params = []
    for k in keywords[:5]:
        where_parts.append("LOWER(title) LIKE %s")
        params.append(f"%{k}%")

    query = f"""
        SELECT {", ".join(select_cols)}
        FROM pending_applications
        WHERE {" OR ".join(where_parts)}
    """
    if order_by:
        query += f" ORDER BY {order_by} DESC"
    query += " LIMIT %s"
    params.append(int(limit))

    cur.execute(query, tuple(params))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in rows]


def find_similar_titles(input_title: str, threshold: float = 0.3):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT title, title_code, state, city, periodicity,
               similarity(title, %s) AS score
        FROM titles
        WHERE similarity(title, %s) > %s
        ORDER BY score DESC
        LIMIT 10
    """, (input_title, input_title, threshold))
    results = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in results]


def find_phonetic_matches(soundex_code: str, metaphone_code: str):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT title, title_code, state, city, periodicity
        FROM titles
        WHERE soundex_code = %s OR metaphone_code = %s
        LIMIT 10
    """, (soundex_code, metaphone_code))
    results = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in results]


def check_disallowed_words(title: str):
    conn = get_connection()
    cur = conn.cursor()
    words = title.lower().split()
    cur.execute("""
        SELECT word FROM disallowed_words
        WHERE word = ANY(%s)
    """, (words,))
    found = [row[0] for row in cur.fetchall()]
    cur.close()
    conn.close()
    return found


def check_disallowed_affixes(title: str):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT affix, type FROM disallowed_affixes")
    affixes = cur.fetchall()
    cur.close()
    conn.close()

    title_lower = title.lower()
    violations = []
    for row in affixes:
        if row['type'] == 'prefix' and title_lower.startswith(row['affix']):
            violations.append(f"Starts with disallowed prefix: '{row['affix']}'")
        if row['type'] == 'suffix' and title_lower.endswith(row['affix']):
            violations.append(f"Ends with disallowed suffix: '{row['affix']}'")
    return violations


def save_application(title: str, status: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO pending_applications (title, status)
        VALUES (%s, %s)
    """, (title, status))
    conn.commit()
    cur.close()
    conn.close()


def is_already_applied(title: str):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT COUNT(*) FROM pending_applications
        WHERE LOWER(title) = LOWER(%s)
    """, (title,))
    count = cur.fetchone()[0]
    cur.close()
    conn.close()
    return count > 0

def check_combination(title: str):
    conn = get_connection()
    cur = conn.cursor()
    
    words = title.lower().split()
    
    # Check if title is made of 2 existing titles joined
    for i in range(1, len(words)):
        part1 = " ".join(words[:i]).upper()
        part2 = " ".join(words[i:]).upper()
        
        cur.execute("""
            SELECT COUNT(*) FROM titles 
            WHERE UPPER(title) = %s
        """, (part1,))
        exists1 = cur.fetchone()[0] > 0
        
        cur.execute("""
            SELECT COUNT(*) FROM titles 
            WHERE UPPER(title) = %s
        """, (part2,))
        exists2 = cur.fetchone()[0] > 0
        
        if exists1 and exists2:
            cur.close()
            conn.close()
            return {
                "passed": False,
                "reason": f"'{title}' is a combination of existing titles '{part1}' and '{part2}'"
            }
    
    cur.close()
    conn.close()
    return {"passed": True}

# Multilingual meaning map
MEANING_MAP = {
    # English : Hindi/other equivalents
    "daily":     ["dainik", "pratidin", "roz"],
    "weekly":    ["saptahik", "hafta"],
    "morning":   ["prabhat", "subah", "bhor", "pratah"],
    "evening":   ["sandhya", "sham", "sayam"],
    "national":  ["rashtriya", "rashtria"],
    "people":    ["jan", "janata", "lok"],
    "news":      ["samachar", "khabar", "varta"],
    "world":     ["vishwa", "duniya", "jagat"],
    "india":     ["bharat", "hindustan"],
    "voice":     ["awaaz", "awaz", "vani"],
    "times":     ["kal", "samay", "kaal"],
    "agriculture": ["krishi", "kisan"],
    "sun":       ["surya", "ravi", "aditya"],
    "earth":     ["prithvi", "dharti", "vasundhara"],
}

def check_multilingual_meaning(new_title: str):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT title FROM titles")
    all_titles = [row['title'].lower() for row in cur.fetchall()]
    cur.close()
    conn.close()

    new_words = new_title.lower().split()
    violations = []

    for eng_word, translations in MEANING_MAP.items():
        new_has_eng = eng_word in new_words
        new_has_translation = any(t in new_words for t in translations)

        for existing_title in all_titles:
            ex_words = existing_title.split()
            ex_has_eng = eng_word in ex_words
            ex_has_translation = any(t in ex_words for t in translations)

            # If new title uses English and existing uses translation (or vice versa)
            if (new_has_eng and ex_has_translation) or (new_has_translation and ex_has_eng):
                violations.append(
                    f"'{new_title}' has same meaning as existing title '{existing_title.upper()}'"
                )
                break

    return violations