from app.database.database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

cur = db.execute(text("""
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'knowledge_chunks'
ORDER BY ordinal_position
"""))

print(*cur.fetchall(), sep="\n")

db.close()