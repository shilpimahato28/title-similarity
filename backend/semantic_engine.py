from sentence_transformers import SentenceTransformer
import numpy as np
import json
import psycopg2
import psycopg2.extras
from database import get_connection

print("Loading MiniLM model...")
model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
print("✅ Semantic model ready!")

def cosine_similarity(a, b):
    """Calculate cosine similarity between two vectors"""
    a = np.array(a)
    b = np.array(b)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))

def get_all_embeddings():
    """Fetch all titles with their embeddings from DB"""
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT id, title, title_code, state, city, embedding 
        FROM titles 
        WHERE embedding IS NOT NULL
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(r) for r in rows]

# In semantic_engine.py — add this function

def semantic_word_level_check(new_title: str, threshold: float = 0.75) -> dict:
    """
    Compare each word of new title against each word of existing titles.
    Catches cases where one word has same meaning even if full title differs.
    """
    new_words = new_title.lower().split()
    new_word_embeddings = model.encode(new_words)
    
    all_titles = get_all_embeddings()
    matches = []

    for existing in all_titles:
        if not existing['embedding']:
            continue

        existing_words = existing['title'].lower().split()
        existing_word_embeddings = model.encode(existing_words)

        # Compare every word pair
        max_word_score = 0.0
        matched_words = []

        for i, nw in enumerate(new_words):
            for j, ew in enumerate(existing_words):
                score = cosine_similarity(
                    new_word_embeddings[i],
                    existing_word_embeddings[j]
                )
                if score > threshold:
                    max_word_score = max(max_word_score, score)
                    matched_words.append(f"{nw}≈{ew}({round(score,2)})")

        if max_word_score >= threshold:
            matches.append({
                "title": existing['title'],
                "title_code": existing['title_code'],
                "state": existing['state'],
                "word_level_score": round(max_word_score, 3),
                "matched_words": matched_words
            })

    matches.sort(key=lambda x: x['word_level_score'], reverse=True)

    return {
        "matches": matches[:5],
        "max_word_score": matches[0]['word_level_score'] if matches else 0.0,
        "is_word_similar": len(matches) > 0
    }

def semantic_similarity_check(new_title: str, threshold: float = 0.80) -> dict:
    """
    Check new title against all existing titles using MiniLM.
    Threshold 0.80 = 80% semantic similarity → reject
    """
    # Generate embedding for new title
    new_embedding = model.encode([new_title])[0].tolist()
    
    # Get all stored embeddings
    all_titles = get_all_embeddings()
    
    matches = []
    
    for existing in all_titles:
        if not existing['embedding']:
            continue
            
        stored_embedding = json.loads(existing['embedding'])
        score = cosine_similarity(new_embedding, stored_embedding)
        
        if score >= threshold:
            matches.append({
                "title": existing['title'],
                "title_code": existing['title_code'],
                "state": existing['state'],
                "city": existing['city'],
                "semantic_score": round(score, 3)
            })
    
    # Sort by highest similarity
    matches.sort(key=lambda x: x['semantic_score'], reverse=True)
    
    return {
        "matches": matches[:5],
        "max_semantic_score": matches[0]['semantic_score'] if matches else 0.0,
        "is_semantically_similar": len(matches) > 0
    }