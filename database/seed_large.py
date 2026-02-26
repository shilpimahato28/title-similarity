import pandas as pd
import psycopg2
import psycopg2.extras
import jellyfish

DB_CONFIG = {
    "host": "localhost",
    "database": "titles_db",
    "user": "postgres",
    "password": "Shilpi28",
    "port": 5432
}

CSV_PATH = "merged_output.csv"
BATCH_SIZE = 1000

print("Reading CSV...")
df = pd.read_csv(CSV_PATH, dtype=str, header=None)
df.columns = ['title_code', 'title', 'hindi_title', 'register_serial_no',
              'regn_no', 'owner_name', 'state', 'city', 'periodicity']
df = df.fillna("")
df = df[df['title'].str.strip() != ""]
print(f"✅ {len(df)} titles found")

conn = psycopg2.connect(**DB_CONFIG)
cur = conn.cursor()

print("Inserting into database in batches...")
success, skipped = 0, 0
batch = []

for i, row in df.iterrows():
    title = row['title'].strip()
    try:
        sdx = jellyfish.soundex(title)
        mph = jellyfish.metaphone(title)
    except:
        sdx, mph = "", ""

    batch.append((
        row['title_code'], title, row['hindi_title'],
        row['register_serial_no'], row['regn_no'],
        row['owner_name'], row['state'], row['city'],
        row['periodicity'], sdx, mph
    ))

    # Insert in batches of 1000
    if len(batch) >= BATCH_SIZE:
        try:
            psycopg2.extras.execute_values(cur, """
                INSERT INTO titles (
                    title_code, title, hindi_title, register_serial_no,
                    regn_no, owner_name, state, city, periodicity,
                    soundex_code, metaphone_code
                ) VALUES %s
                ON CONFLICT (title_code) DO NOTHING
            """, batch)
            conn.commit()
            success += len(batch)
            print(f"  {success}/{len(df)} inserted...")
        except Exception as e:
            skipped += len(batch)
            print(f"  Batch error: {e}")
        batch = []

# Insert remaining
if batch:
    try:
        psycopg2.extras.execute_values(cur, """
            INSERT INTO titles (
                title_code, title, hindi_title, register_serial_no,
                regn_no, owner_name, state, city, periodicity,
                soundex_code, metaphone_code
            ) VALUES %s
            ON CONFLICT (title_code) DO NOTHING
        """, batch)
        conn.commit()
        success += len(batch)
    except Exception as e:
        skipped += len(batch)

cur.close()
conn.close()
print(f"\n✅ Done! {success} inserted, {skipped} skipped.")