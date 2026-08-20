# ============================================================
# VECTOR STORE
# PostgreSQL + pgvector
# ============================================================

from typing import Any, Dict, List

from sqlalchemy import text

from app.database.database import SessionLocal


# ============================================================
# CONFIGURATION
# ============================================================

EMBEDDING_DIMENSION = 384

TABLE_NAME = "knowledge_chunks"

SIMILARITY_OPERATOR = "<=>"


# ============================================================
# DATABASE CONNECTION
# ============================================================

def get_vector_store_session():
    """
    Return a SQLAlchemy database session.

    PostgreSQL + pgvector is used as the vector store.
    """

    return SessionLocal()


# ============================================================
# CHECK DATABASE CONNECTION
# ============================================================

def check_database_connection() -> bool:
    """
    Check whether PostgreSQL is reachable.
    """

    db = SessionLocal()

    try:
        result = db.execute(
            text("SELECT 1")
        ).scalar()

        return result == 1

    except Exception:
        return False

    finally:
        db.close()


# ============================================================
# CHECK PGVECTOR
# ============================================================

def check_pgvector() -> bool:
    """
    Check whether the pgvector extension is installed.
    """

    db = SessionLocal()

    try:

        result = db.execute(
            text(
                """
                SELECT EXISTS (
                    SELECT 1
                    FROM pg_extension
                    WHERE extname = 'vector'
                )
                """
            )
        ).scalar()

        return bool(result)

    except Exception:
        return False

    finally:
        db.close()


# ============================================================
# CHECK KNOWLEDGE CHUNKS TABLE
# ============================================================

def check_knowledge_chunks_table() -> bool:
    """
    Check whether the knowledge_chunks table exists.
    """

    db = SessionLocal()

    try:

        result = db.execute(
            text(
                """
                SELECT EXISTS (
                    SELECT 1
                    FROM information_schema.tables
                    WHERE table_name = 'knowledge_chunks'
                )
                """
            )
        ).scalar()

        return bool(result)

    except Exception:
        return False

    finally:
        db.close()


# ============================================================
# COUNT STORED CHUNKS
# ============================================================

def get_chunk_count() -> int:
    """
    Return the total number of knowledge chunks
    stored in PostgreSQL.
    """

    db = SessionLocal()

    try:

        result = db.execute(
            text(
                """
                SELECT COUNT(*)
                FROM knowledge_chunks
                """
            )
        ).scalar()

        return int(result or 0)

    finally:
        db.close()


# ============================================================
# COUNT EMBEDDED CHUNKS
# ============================================================

def get_embedded_chunk_count() -> int:
    """
    Return the number of knowledge chunks
    that contain an embedding.
    """

    db = SessionLocal()

    try:

        result = db.execute(
            text(
                """
                SELECT COUNT(*)
                FROM knowledge_chunks
                WHERE embedding IS NOT NULL
                """
            )
        ).scalar()

        return int(result or 0)

    finally:
        db.close()


# ============================================================
# COUNT MISSING EMBEDDINGS
# ============================================================

def get_missing_embedding_count() -> int:
    """
    Return the number of knowledge chunks
    that do not have an embedding.
    """

    db = SessionLocal()

    try:

        result = db.execute(
            text(
                """
                SELECT COUNT(*)
                FROM knowledge_chunks
                WHERE embedding IS NULL
                """
            )
        ).scalar()

        return int(result or 0)

    finally:
        db.close()


# ============================================================
# VECTOR SIMILARITY SEARCH
# ============================================================

def similarity_search(
    query_embedding: List[float],
    limit: int = 5,
) -> List[Any]:
    """
    Perform cosine similarity search using pgvector.

    pgvector's <=> operator returns cosine distance.

    Smaller distance = more similar.

    Parameters
    ----------
    query_embedding:
        Query embedding vector with 384 dimensions.

    limit:
        Number of results to return.
    """

    # --------------------------------------------------------
    # Validate embedding
    # --------------------------------------------------------

    if not query_embedding:
        return []

    if len(query_embedding) != EMBEDDING_DIMENSION:

        raise ValueError(
            "Invalid query embedding dimension. "
            f"Expected {EMBEDDING_DIMENSION}, "
            f"received {len(query_embedding)}."
        )

    # --------------------------------------------------------
    # Validate limit
    # --------------------------------------------------------

    if limit <= 0:
        return []

    # Prevent accidentally requesting an unreasonable
    # number of rows.

    limit = min(int(limit), 100)

    db = SessionLocal()

    try:

        rows = db.execute(
            text(
                """
                SELECT
                    id,
                    problem_id,
                    title,
                    topic,
                    difficulty,
                    pattern,
                    section,
                    content,
                    source,

                    embedding <=> CAST(
                        :query_embedding AS vector
                    ) AS distance

                FROM knowledge_chunks

                WHERE embedding IS NOT NULL

                ORDER BY
                    embedding <=> CAST(
                        :query_embedding AS vector
                    )

                LIMIT :limit
                """
            ),
            {
                "query_embedding": str(query_embedding),
                "limit": limit,
            },
        ).fetchall()

        return rows

    finally:
        db.close()


# ============================================================
# GET VECTOR STORE INFORMATION
# ============================================================

def get_vector_store_info() -> Dict[str, Any]:
    """
    Return information about the vector store.
    """

    return {
        "database": "PostgreSQL",
        "vector_extension": "pgvector",
        "table": TABLE_NAME,
        "embedding_dimension": EMBEDDING_DIMENSION,
        "similarity_metric": "cosine distance",
        "operator": SIMILARITY_OPERATOR,
    }


# ============================================================
# GET VECTOR STORE STATUS
# ============================================================

def get_vector_store_status() -> Dict[str, Any]:
    """
    Return a complete health/status report for the vector store.
    """

    database_connected = check_database_connection()

    pgvector_available = False
    table_exists = False
    total_chunks = 0
    embedded_chunks = 0
    missing_embeddings = 0

    if database_connected:

        pgvector_available = check_pgvector()

        table_exists = check_knowledge_chunks_table()

        if table_exists:

            total_chunks = get_chunk_count()

            embedded_chunks = get_embedded_chunk_count()

            missing_embeddings = get_missing_embedding_count()

    return {
        "database_connected": database_connected,
        "pgvector_available": pgvector_available,
        "table_exists": table_exists,
        "total_chunks": total_chunks,
        "embedded_chunks": embedded_chunks,
        "missing_embeddings": missing_embeddings,
        "embedding_dimension": EMBEDDING_DIMENSION,
    }


# ============================================================
# MANUAL TEST
# ============================================================

if __name__ == "__main__":

    print()
    print("==============================================")
    print(" POSTGRESQL + PGVECTOR VECTOR STORE")
    print("==============================================")

    # --------------------------------------------------------
    # Vector store information
    # --------------------------------------------------------

    print()
    print("Vector store information:")

    info = get_vector_store_info()

    for key, value in info.items():

        print(
            f"{key}: {value}"
        )

    # --------------------------------------------------------
    # Database connection
    # --------------------------------------------------------

    print()
    print("Checking PostgreSQL connection...")

    if check_database_connection():

        print(
            "PostgreSQL connection: OK"
        )

    else:

        print(
            "PostgreSQL connection: FAILED"
        )

    # --------------------------------------------------------
    # pgvector
    # --------------------------------------------------------

    print()
    print("Checking pgvector...")

    if check_pgvector():

        print(
            "pgvector extension: OK"
        )

    else:

        print(
            "pgvector extension: NOT FOUND"
        )

    # --------------------------------------------------------
    # knowledge_chunks table
    # --------------------------------------------------------

    print()
    print("Checking knowledge_chunks table...")

    if check_knowledge_chunks_table():

        print(
            "knowledge_chunks table: OK"
        )

    else:

        print(
            "knowledge_chunks table: NOT FOUND"
        )

    # --------------------------------------------------------
    # Chunk statistics
    # --------------------------------------------------------

    print()
    print("Checking stored knowledge chunks...")

    try:

        total = get_chunk_count()

        embedded = get_embedded_chunk_count()

        missing = get_missing_embedding_count()

        print(
            f"Total chunks: {total}"
        )

        print(
            f"Chunks with embeddings: {embedded}"
        )

        print(
            f"Chunks without embeddings: {missing}"
        )

    except Exception as error:

        print(
            f"Database error: {error}"
        )

    # --------------------------------------------------------
    # Final status
    # --------------------------------------------------------

    print()
    print("Vector store status:")

    try:

        status = get_vector_store_status()

        for key, value in status.items():

            print(
                f"{key}: {value}"
            )

    except Exception as error:

        print(
            f"Status error: {error}"
        )

    print()
    print("==============================================")
    print(" VECTOR STORE CHECK COMPLETED")
    print("==============================================")