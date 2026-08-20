from typing import Any, Dict, List, Set

from langchain_core.documents import Document
from sqlalchemy import text

from app.database.database import SessionLocal
from app.rag.embeddings import embed_query


# ============================================================
# CONFIGURATION
# ============================================================

DEFAULT_TOP_K = 5
MIN_CANDIDATES = 50

# Maximum number of semantic candidates retrieved from pgvector.
# We rerank these candidates before returning the final results.
MAX_CANDIDATES = 100


# ============================================================
# TEXT UTILITIES
# ============================================================

def normalize_text(value: str) -> str:
    """
    Normalize text for deterministic matching.

    Example:
        "3Sum Closest"      -> "3sum closest"
        "3sum_closest"      -> "3sum closest"
        "Problem 16: 3Sum"  -> "problem 16 3sum"
    """

    if not value:
        return ""

    replacements = {
        "-": " ",
        "_": " ",
        ":": " ",
        ",": " ",
        "/": " ",
    }

    value = value.lower()

    for old, new in replacements.items():
        value = value.replace(old, new)

    return " ".join(value.split())


def remove_problem_prefix(value: str) -> str:
    """
    Remove prefixes such as:

        Problem 16
        Problem 253

    """

    normalized = normalize_text(value)

    parts = normalized.split()

    if (
        len(parts) >= 3
        and parts[0] == "problem"
        and parts[1].isdigit()
    ):
        return " ".join(parts[2:])

    return normalized


# ============================================================
# PROBLEM MATCHING
# ============================================================

def canonical_problem_id(
    title: str,
    problem_id: str,
) -> str:
    """
    Create a normalized problem identifier.

    Prefer problem_id because it comes directly from the
    Markdown filename.
    """

    normalized_id = normalize_text(problem_id)

    if normalized_id:
        return normalized_id

    return remove_problem_prefix(title)


def problem_name_matches(
    query: str,
    title: str,
    problem_id: str,
) -> bool:
    """
    Determine whether the query explicitly mentions
    the candidate problem.
    """

    query_normalized = normalize_text(query)

    title_normalized = remove_problem_prefix(title)
    problem_id_normalized = normalize_text(problem_id)

    if not query_normalized:
        return False

    # Exact normalized title inside query.
    if (
        title_normalized
        and title_normalized in query_normalized
    ):
        return True

    # Exact problem ID inside query.
    if (
        problem_id_normalized
        and problem_id_normalized in query_normalized
    ):
        return True

    return False


# ============================================================
# SECTION QUALITY
# ============================================================

def section_score(section: str) -> float:
    """
    Lower score = better.

    This controls which sections are preferred when multiple
    chunks belong to the same problem.
    """

    section = normalize_text(section)

    high_value_sections = {
        "optimized approach": -0.12,
        "key idea": -0.10,
        "interview explanation": -0.10,
        "algorithm": -0.08,
        "solution": -0.08,
        "implementation": -0.08,
        "code": -0.08,
    }

    useful_sections = {
        "problem": -0.04,
        "problem description": -0.04,
        "hints": -0.03,
        "common mistakes": -0.02,
        "edge cases": -0.01,
        "complexity analysis": -0.01,
    }

    low_value_sections = {
        "introduction": 0.04,
        "pattern": 0.03,
    }

    if section in high_value_sections:
        return high_value_sections[section]

    if section in useful_sections:
        return useful_sections[section]

    if section in low_value_sections:
        return low_value_sections[section]

    return 0.0


# ============================================================
# QUERY INTENT
# ============================================================

def detect_query_intent(query: str) -> Dict[str, bool]:
    """
    Detect the primary intent of the user query.
    """

    normalized = normalize_text(query)

    return {
        "code": any(
            term in normalized
            for term in [
                "code",
                "implementation",
                "implement",
                "write program",
                "program",
                "solution",
                "coding",
            ]
        ),

        "complexity": any(
            term in normalized
            for term in [
                "time complexity",
                "space complexity",
                "complexity",
                "big o",
            ]
        ),

        "hint": any(
            term in normalized
            for term in [
                "hint",
                "help me",
                "give me a clue",
                "approach",
            ]
        ),

        "explanation": any(
            term in normalized
            for term in [
                "explain",
                "explanation",
                "how does",
                "how do",
                "why",
            ]
        ),
    }


# ============================================================
# QUERY / CONTENT MATCHING
# ============================================================

def keyword_overlap_score(
    query: str,
    title: str,
    problem_id: str,
    pattern: str,
    content: str,
) -> float:
    """
    Reward useful lexical overlap.

    Lower score = better.
    """

    query_words = set(
        normalize_text(query).split()
    )

    title_words = set(
        normalize_text(title).split()
    )

    problem_words = set(
        normalize_text(problem_id).split()
    )

    pattern_words = set(
        normalize_text(pattern).split()
    )

    content_words = set(
        normalize_text(content).split()
    )

    score = 0.0

    title_overlap = query_words & title_words

    if title_overlap:
        score -= min(
            0.12,
            len(title_overlap) * 0.03,
        )

    problem_overlap = query_words & problem_words

    if problem_overlap:
        score -= min(
            0.10,
            len(problem_overlap) * 0.03,
        )

    pattern_overlap = query_words & pattern_words

    if pattern_overlap:
        score -= min(
            0.06,
            len(pattern_overlap) * 0.02,
        )

    content_overlap = query_words & content_words

    if content_overlap:
        score -= min(
            0.06,
            len(content_overlap) * 0.005,
        )

    return score


# ============================================================
# CONCEPT MATCHING
# ============================================================

def concept_score(
    query: str,
    title: str,
    pattern: str,
    content: str,
) -> float:
    """
    Reward direct matches for common DSA concepts.
    """

    query_normalized = normalize_text(query)
    title_normalized = normalize_text(title)
    pattern_normalized = normalize_text(pattern)
    content_normalized = normalize_text(content)

    concepts = [
        "binary search",
        "two pointer",
        "two pointers",
        "sliding window",
        "dynamic programming",
        "backtracking",
        "recursion",
        "greedy",
        "hash map",
        "hashmap",
        "heap",
        "priority queue",
        "linked list",
        "binary tree",
        "binary search tree",
        "graph",
        "stack",
        "queue",
    ]

    score = 0.0

    for concept in concepts:

        if concept not in query_normalized:
            continue

        if concept in title_normalized:
            score -= 0.15

        elif concept in pattern_normalized:
            score -= 0.10

        elif concept in content_normalized:
            score -= 0.06

    return score


# ============================================================
# INTENT SCORE
# ============================================================

def intent_score(
    query: str,
    section: str,
    content: str,
) -> float:
    """
    Match the retrieved section to the user's intent.
    """

    intent = detect_query_intent(query)

    section_normalized = normalize_text(section)
    content_normalized = normalize_text(content)

    score = 0.0

    # --------------------------------------------------------
    # CODE
    # --------------------------------------------------------

    if intent["code"]:

        if section_normalized in {
            "implementation",
            "code",
            "solution",
            "java solution",
        }:
            score -= 0.15

        if any(
            token in content_normalized
            for token in [
                "public class",
                "public static",
                "return",
                "while",
                "for",
            ]
        ):
            score -= 0.05

    # --------------------------------------------------------
    # COMPLEXITY
    # --------------------------------------------------------

    if intent["complexity"]:

        if "complexity" in section_normalized:
            score -= 0.15

        if "time complexity" in content_normalized:
            score -= 0.05

        if "space complexity" in content_normalized:
            score -= 0.05

    # --------------------------------------------------------
    # EXPLANATION
    # --------------------------------------------------------

    if intent["explanation"]:

        if section_normalized in {
            "key idea",
            "algorithm",
            "optimized approach",
            "interview explanation",
        }:
            score -= 0.10

    # --------------------------------------------------------
    # HINT
    # --------------------------------------------------------

    if intent["hint"]:

        if section_normalized == "hints":
            score -= 0.12

    return score


# ============================================================
# RELATED PROBLEM PENALTY
# ============================================================

def related_problem_penalty(
    query: str,
    candidate_title: str,
    candidate_problem_id: str,
) -> float:
    """
    Prevent closely related problems from outranking the
    explicitly requested problem.

    This is deliberately generic rather than maintaining a
    large hard-coded list of every DSA problem.
    """

    query_normalized = normalize_text(query)

    candidate_id = canonical_problem_id(
        candidate_title,
        candidate_problem_id,
    )

    # Important problem families.
    families = [
        (
            "3sum closest",
            "3sum",
        ),
        (
            "3sum smaller",
            "3sum",
        ),
        (
            "contains duplicate ii",
            "contains duplicate",
        ),
        (
            "contains duplicate iii",
            "contains duplicate",
        ),
        (
            "majority element ii",
            "majority element",
        ),
        (
            "intersection of two arrays ii",
            "intersection of two arrays",
        ),
        (
            "meeting rooms ii",
            "meeting rooms",
        ),
    ]

    for requested, related in families:

        if requested in query_normalized:

            if candidate_id == related:
                return 0.25

    return 0.0


# ============================================================
# RETRIEVER
# ============================================================

def similarity_search(
    query: str,
    top_k: int = DEFAULT_TOP_K,
) -> List[Document]:
    """
    Retrieve relevant DSA knowledge from PostgreSQL + pgvector.

    Pipeline:

        User query
             ↓
        Query embedding
             ↓
        pgvector semantic search
             ↓
        Candidate retrieval
             ↓
        Metadata / keyword reranking
             ↓
        Final Documents
    """

    if not query or not query.strip():
        return []

    if top_k <= 0:
        return []

    # --------------------------------------------------------
    # 1. Generate query embedding
    # --------------------------------------------------------

    query_embedding = embed_query(query)

    if not query_embedding:
        return []

    if len(query_embedding) != 384:
        raise ValueError(
            "Invalid query embedding dimension. "
            f"Expected 384, got {len(query_embedding)}."
        )

    # --------------------------------------------------------
    # 2. Retrieve semantic candidates
    # --------------------------------------------------------

    candidate_k = min(
        max(top_k * 10, MIN_CANDIDATES),
        MAX_CANDIDATES,
    )

    db = SessionLocal()

    try:

        query_sql = text(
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

            LIMIT :candidate_k
            """
        )

        result = db.execute(
            query_sql,
            {
                "query_embedding": str(
                    query_embedding
                ),
                "candidate_k": candidate_k,
            },
        )

        rows = result.fetchall()

    finally:

        db.close()

    if not rows:
        return []

    # --------------------------------------------------------
    # 3. Rerank
    # --------------------------------------------------------

    candidates: List[Dict[str, Any]] = []

    for row in rows:

        distance = float(row.distance)

        exact_match = problem_name_matches(
            query=query,
            title=row.title,
            problem_id=row.problem_id,
        )

        score = distance

        # ----------------------------------------------------
        # Explicit problem match
        # ----------------------------------------------------

        if exact_match:
            score -= 0.30

        # ----------------------------------------------------
        # Section quality
        # ----------------------------------------------------

        score += section_score(
            row.section
        )

        # ----------------------------------------------------
        # Keyword matching
        # ----------------------------------------------------

        score += keyword_overlap_score(
            query=query,
            title=row.title,
            problem_id=row.problem_id,
            pattern=row.pattern,
            content=row.content,
        )

        # ----------------------------------------------------
        # Concept matching
        # ----------------------------------------------------

        score += concept_score(
            query=query,
            title=row.title,
            pattern=row.pattern,
            content=row.content,
        )

        # ----------------------------------------------------
        # User intent
        # ----------------------------------------------------

        score += intent_score(
            query=query,
            section=row.section,
            content=row.content,
        )

        # ----------------------------------------------------
        # Related problem penalty
        # ----------------------------------------------------

        score += related_problem_penalty(
            query=query,
            candidate_title=row.title,
            candidate_problem_id=row.problem_id,
        )

        candidates.append(
            {
                "row": row,
                "score": score,
                "distance": distance,
                "exact_match": exact_match,
            }
        )

    # --------------------------------------------------------
    # 4. Sort
    # --------------------------------------------------------

    candidates.sort(
        key=lambda item: (
            not item["exact_match"],
            item["score"],
        )
    )

    # --------------------------------------------------------
    # 5. Convert to LangChain Documents
    # --------------------------------------------------------

    documents: List[Document] = []

    for candidate in candidates[:top_k]:

        row = candidate["row"]

        documents.append(
            Document(
                page_content=row.content,

                metadata={
                    "id": row.id,
                    "problem_id": row.problem_id,
                    "title": row.title,
                    "topic": row.topic,
                    "difficulty": row.difficulty,
                    "pattern": row.pattern,
                    "section": row.section,
                    "source": row.source,

                    "distance": candidate["distance"],
                    "rerank_score": candidate["score"],
                    "exact_problem_match": candidate[
                        "exact_match"
                    ],
                },
            )
        )

    return documents


# ============================================================
# SIMPLE RETRIEVER TEST
# ============================================================

if __name__ == "__main__":

    print()
    print("==============================================")
    print(" DSA COACH RETRIEVER TEST")
    print("==============================================")

    query = input(
        "\nEnter your DSA question: "
    ).strip()

    if not query:

        print("No query provided.")

    else:

        print()
        print(
            f"Searching for: {query}"
        )

        results = similarity_search(
            query,
            top_k=5,
        )

        print()
        print(
            f"Retrieved {len(results)} chunks."
        )

        print()

        for index, document in enumerate(
            results,
            start=1,
        ):

            print(
                "------------------------------------------"
            )

            print(
                f"Result #{index}"
            )

            print(
                f"Title: "
                f"{document.metadata.get('title')}"
            )

            print(
                f"Problem ID: "
                f"{document.metadata.get('problem_id')}"
            )

            print(
                f"Section: "
                f"{document.metadata.get('section')}"
            )

            print(
                f"Distance: "
                f"{document.metadata.get('distance'):.4f}"
            )

            print(
                f"Rerank score: "
                f"{document.metadata.get('rerank_score'):.4f}"
            )

            print(
                f"Exact match: "
                f"{document.metadata.get('exact_problem_match')}"
            )

            print()
            print(
                document.page_content[:500]
            )

            print()