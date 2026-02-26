from sentence_transformers import SentenceTransformer
import psycopg2
import json

DB_CONFIG = {
    "host": "localhost",
    "database": "titles_db",
    "user": "postgres",
    "password": "Shilpi28",
    "port": 5432
}

print("Loading MiniLM model...")
model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
print("✅ Model loaded!")

conn = psycopg2.connect(**DB_CONFIG)
cur = conn.cursor()

# Get all titles
cur.execute("SELECT id, title FROM titles")
rows = cur.fetchall()
print(f"Generating embeddings for {len(rows)} titles...")

for row_id, title in rows:
    embedding = model.encode([title])[0].tolist()
    embedding_json = json.dumps(embedding)
    
    cur.execute("""
        UPDATE titles SET embedding = %s WHERE id = %s
    """, (embedding_json, row_id))

conn.commit()
cur.close()
conn.close()
print("✅ All embeddings stored in database!")