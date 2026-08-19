from app.rag.generator import generate_answer


def run_coach_agent(
    query: str,
    mode: str = "explain",
    language: str = "java",
    code: str = "",
    problem: dict | None = None,
    conversation: list | None = None,
    retrieved_documents: list | None = None,
):
    """
    Main DSA Coach Agent.

    Uses the documents retrieved by the LangGraph
    RAG retrieval node to generate the final response.
    """

    instruction = """
You are the DSA Coach Agent.

Explain the DSA concept clearly and accurately.

Use:
- simple language
- intuition
- step-by-step reasoning
- small examples where useful
- time complexity
- space complexity

Do not unnecessarily provide complete code unless
the user specifically asks for it.

Use the retrieved DSA knowledge as the primary source.
"""

    enhanced_query = f"""
You are the DSA Coach Agent inside a multi-agent DSA Coach.

Your instruction:

{instruction}

User question:
{query}

Programming language:
{language}

Problem context:
{problem if problem else "No problem context provided."}

User code:
{code if code else "No code provided."}

Previous conversation:
{conversation if conversation else "No previous conversation."}

Use the retrieved DSA knowledge as the primary source
for your answer.
"""

    documents = retrieved_documents or []

    return generate_answer(
        query=enhanced_query,
        documents=documents,
        language=language,
    )