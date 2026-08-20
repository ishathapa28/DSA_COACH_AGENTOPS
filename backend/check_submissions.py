from sqlalchemy import text

from app.database.database import SessionLocal


db = SessionLocal()

try:

    rows = db.execute(
        text(
            """
            SELECT
                id,
                user_id,
                problem_id,
                language,
                status,
                passed,
                created_at
            FROM submissions
            ORDER BY id DESC
            """
        )
    ).fetchall()

    print("\n========== SUBMISSIONS ==========")

    if not rows:
        print("No submissions stored yet.")
    else:
        for row in rows:
            print(row)

    print("=================================\n")

finally:
    db.close()