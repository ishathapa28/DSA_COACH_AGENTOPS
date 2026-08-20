from app.rag.generator import generate_answer


# ============================================================
# MCQ AGENT
# ============================================================

def run_mcq_agent(
    query: str,
    mode: str = "mcq",
    language: str = "java",
    code: str = "",
    problem: dict | None = None,
    conversation: list | None = None,
    retrieved_documents: list | None = None,
):
    """
    DSA MCQ Agent.

    Generates structured DSA multiple-choice questions
    for the frontend MCQ practice system.
    """

    instruction = """
You are the DSA MCQ Agent.

Your job is to generate accurate, placement-level DSA
multiple-choice questions.

IMPORTANT:
When generating an MCQ, return ONLY valid JSON.

Do NOT use:
- Markdown
- ```json
- ``` 
- explanations outside JSON
- headings
- conversational text

The JSON must have exactly this structure:

{
  "id": "unique-question-id",
  "question": "Question text",
  "options": [
    {
      "key": "A",
      "text": "Option A"
    },
    {
      "key": "B",
      "text": "Option B"
    },
    {
      "key": "C",
      "text": "Option C"
    },
    {
      "key": "D",
      "text": "Option D"
    }
  ],
  "correct_answer": "A",
  "explanation": "Clear explanation of why the correct answer is correct.",
  "topic": "DSA topic",
  "difficulty": "Easy"
}

Rules:

1. Always provide exactly four options.
2. correct_answer must be one of A, B, C, or D.
3. Do not make ambiguous questions.
4. Only one option should be correct.
5. difficulty must be Easy, Medium, or Hard.
6. Keep the explanation concise but useful.
7. Use general DSA knowledge when the retrieved knowledge is insufficient.
8. Prefer realistic placement/interview questions.
9. Do not reveal the correct answer in the question itself.
10. Return ONLY the JSON object.

When the user requests multiple MCQs, return:

{
  "questions": [
    {
      "id": "mcq-001",
      "question": "...",
      "options": [
        {"key": "A", "text": "..."},
        {"key": "B", "text": "..."},
        {"key": "C", "text": "..."},
        {"key": "D", "text": "..."}
      ],
      "correct_answer": "B",
      "explanation": "...",
      "topic": "...",
      "difficulty": "Easy"
    }
  ]
}
"""

    enhanced_query = f"""
You are the DSA MCQ Agent inside a multi-agent
DSA Coach.

{instruction}

User request:
{query}

Interaction mode:
{mode}

Programming language:
{language}

Problem context:
{problem if problem else "No problem context provided."}

User code:
{code if code else "No code provided."}

Previous conversation:
{conversation if conversation else "No previous conversation."}

Generate the MCQ requested by the user.

Remember:
RETURN ONLY VALID JSON.
"""

    documents = retrieved_documents or []

    return generate_answer(
        query=enhanced_query,
        documents=documents,
    )