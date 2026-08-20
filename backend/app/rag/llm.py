import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI


load_dotenv()

MODEL_NAME = "gemini-3.6-flash"

def extract_prompt_value(
    prompt_text: str,
    labels: list[str],
) -> str:
    """
    Extract text following the first matching label.

    Stops at known sections so the mock evaluator does not
    accidentally consume the rest of the full prompt.
    """

    for label in labels:

        start = prompt_text.find(label)

        if start == -1:
            continue

        value = prompt_text[
            start + len(label):
        ].strip()

        stop_markers = [
            "\nEvaluate the answer",
            "\nReturn clean Markdown",
            "\nDo not provide",
            "\nInteraction mode:",
            "\nProgramming language:",
            "\nProblem context:",
            "\nUser code:",
            "\nPrevious conversation:",
            "\nUse the retrieved",
            "\nRetrieved Knowledge:",
        ]

        positions = []

        for marker in stop_markers:

            position = value.find(marker)

            if position != -1:
                positions.append(position)

        if positions:
            value = value[
                :min(positions)
            ]

        return value.strip()

    return ""

class MockLLM:

    def invoke(self, prompt):

        prompt_text = str(prompt)

        prompt_lower = prompt_text.lower()

        # ====================================================
        # HINT AGENT
        # ====================================================

        if "hint agent" in prompt_lower:

            answer = """
            ### Hint

            Think about what information you need to remember while
            scanning through the input.

            Ask yourself whether you can avoid checking every possible pair.

            Try to identify a data structure that can help you quickly
            check whether the value you need has already appeared.
            """

            return MockResponse(answer)

        # ====================================================
        # CODE AGENT
        # ====================================================

        if "code agent" in prompt_lower:

            answer = """
            ### Code Review

            Let's analyze your code.

            First, trace the code with a small example and identify the
            first point where the actual behavior differs from what you expect.

            Also check the time and space complexity of your approach.
            """

            return MockResponse(answer)

        # ====================================================
        # INTERVIEW ANSWER EVALUATION
        # ====================================================
    
        if (
            "candidate's answer:" in prompt_lower
            or "candidate answer:" in prompt_lower
            or "evaluate the answer" in prompt_lower
        ):

            question = extract_prompt_value(
                prompt_text,
                [
                    "Interview question:",
                    "Interview Question:",
                ],
            )

            candidate_answer = extract_prompt_value(
                prompt_text,
                [
                    "Candidate's answer:",
                    "Candidate Answer:",
                ],
            )

            if not question:
                question = "the interview question"

            if not candidate_answer:
                candidate_answer = "No answer provided."

            answer_length = len(
                candidate_answer.strip().split()
            )

            if answer_length < 5:

                evaluation = "Partially correct"
                strengths = (
                    "You attempted the question, but the answer "
                    "needs more explanation."
                )
                missing = (
                    "The answer is too brief to demonstrate a "
                    "complete understanding."
                )
                improvement = (
                    "Define the concept clearly, explain the main "
                    "points, and give a simple example."
                )
                score = 4

            elif answer_length < 20:

                evaluation = "Partially correct"
                strengths = (
                    "You identified part of the idea and started "
                    "answering the question directly."
                )
                missing = (
                    "More detail and a concrete example would make "
                    "the answer stronger."
                )
                improvement = (
                    "Structure the answer as: definition → key idea "
                    "→ example → complexity or practical use."
                )
                score = 6

            else:

                evaluation = "Good"
                strengths = (
                    "Your answer provides a reasonable explanation "
                    "and addresses the question directly."
                )
                missing = (
                    "For a stronger interview answer, add a concise "
                    "example and mention any important trade-offs."
                )
                improvement = (
                    "Give the answer in a structured way and finish "
                    "with a practical example or interview takeaway."
                )
                score = 8

            answer = f"""
            ### Evaluation

            **{evaluation}**

            ### What You Did Well

            {strengths}

            ### What Is Missing

            {missing}

            ### How to Improve

            {improvement}

            ### Interview Score

            **{score}/10**
            """.strip()

            return MockResponse(answer)

        # ====================================================
        # GENERIC INTERVIEW AGENT
        # ====================================================

        if "interview agent" in prompt_lower:

            answer = """
            ### Interview Question

            Explain the difference between an ArrayList and a LinkedList
            in Java.

            Answer the question as if you were in a technical interview.
            """

            return MockResponse(answer)

        # ====================================================
        # MCQ AGENT
        # ====================================================

        if "mcq agent" in prompt_lower:

            answer = """
            ### MCQ

            Which data structure provides average O(1) lookup time?

            A. ArrayList  
            B. LinkedList  
            C. HashMap  
            D. Stack

            Choose one option and explain your reasoning.
            """

            return MockResponse(answer)

        # ====================================================
        # ROADMAP AGENT
        # ====================================================

        if "roadmap agent" in prompt_lower:

            answer = """
            ### DSA Learning Sequence

            1. Arrays
            2. Strings
            3. Hashing
            4. Two Pointers
            5. Sliding Window
            6. Linked Lists
            7. Stack and Queue
            8. Trees
            9. Graphs
            10. Dynamic Programming

            Focus on patterns rather than memorizing individual solutions.
            """

            return MockResponse(answer)

        # ====================================================
        # DEFAULT
        # ====================================================

        answer = """
        This is a mock AI response.

        Start by identifying:

        1. What the problem is asking.
        2. What information you need to maintain.
        3. Which data structure or algorithm can make the operation efficient.
        """

        return MockResponse(answer)

class MockResponse:

    def __init__(self, content):
        self.content = content

def create_llm() -> ChatGoogleGenerativeAI:
    """
    Create the Gemini LLM used by the DSA Coach.

    USE_MOCK_LLM=true  -> Local mock response, no Gemini API call.
    USE_MOCK_LLM=false -> Real Gemini.
    """

    use_mock = os.getenv(
        "USE_MOCK_LLM",
        "false"
    ).lower() == "true"

    # --------------------------------------------------------
    # MOCK MODE
    # --------------------------------------------------------

    if use_mock:
        print("⚠️ MOCK LLM ENABLED — Gemini will NOT be called.")
        return MockLLM()

    # --------------------------------------------------------
    # REAL GEMINI MODE
    # --------------------------------------------------------

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured in the .env file."
        )

    print("🤖 REAL GEMINI LLM ENABLED")

    return ChatGoogleGenerativeAI(
        model=MODEL_NAME,
        api_key=api_key,
        temperature=0.2,
    )