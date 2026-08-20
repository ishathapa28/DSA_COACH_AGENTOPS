import json
import re
from pathlib import Path
from collections import defaultdict


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_FILE = BASE_DIR / "generated" / "problems.json"

# Search all markdown files inside backend.
# venv and Python cache files are ignored.
EXCLUDED_DIRS = {
    "venv",
    ".venv",
    "__pycache__",
    "site-packages",
}


# ============================================================
# HELPERS
# ============================================================

def clean_text(value: str) -> str:
    if not value:
        return ""

    value = value.replace("\\_", "_")
    value = value.replace("\\-", "-")
    value = value.replace("\\>", ">")

    # Remove markdown bold / italic markers.
    value = value.replace("**", "")
    value = value.replace("***", "")
    value = value.replace("*", "")

    return value.strip()


def normalize_problem_id(value: str) -> str:
    value = clean_text(value).strip().lower()

    value = value.replace(" ", "_")
    value = value.replace("-", "_")

    value = re.sub(r"[^a-z0-9_]", "", value)
    value = re.sub(r"_+", "_", value)

    return value.strip("_")


def extract_field(text: str, field_name: str) -> str:
    """
    Extract:

    Title: Check if the Array is Sorted
    Difficulty: Easy
    Topic: arrays
    Pattern: Adjacent Comparison
    """

    pattern = re.compile(
        rf"(?im)^\s*{re.escape(field_name)}\s*:\s*(.+?)\s*$"
    )

    match = pattern.search(text)

    if not match:
        return ""

    return clean_text(match.group(1))


def extract_section(text: str, section_name: str) -> str:
    """
    Extract content between:

    ## Section Name

    and the next ## heading.
    """

    pattern = re.compile(
        rf"(?is)^##\s*{re.escape(section_name)}\s*$"
        rf"(.*?)(?=^##\s+|\Z)",
        re.MULTILINE,
    )

    match = pattern.search(text)

    if not match:
        return ""

    return match.group(1).strip()


def extract_subsection(
    section_text: str,
    subsection_name: str,
) -> str:
    """
    Extract:

    ### Hint 1

    until the next ### heading.
    """

    pattern = re.compile(
        rf"(?is)^###\s*{re.escape(subsection_name)}\s*$"
        rf"(.*?)(?=^###\s+|\Z)",
        re.MULTILINE,
    )

    match = pattern.search(section_text)

    if not match:
        return ""

    return clean_text(match.group(1))


# ============================================================
# HINT EXTRACTION
# ============================================================

def extract_hints(text: str) -> list[str]:

    hints_section = extract_section(
        text,
        "Hints",
    )

    if not hints_section:
        return []

    hints = []

    matches = re.finditer(
        r"(?is)^###\s*Hint\s+\d+\s*$"
        r"(.*?)(?=^###\s+|\Z)",
        hints_section,
        re.MULTILINE,
    )

    for match in matches:

        hint = clean_text(
            match.group(1)
        ).replace("---", "").strip()

        if hint:
            hints.append(hint)

    return hints


# ============================================================
# COMPLEXITY EXTRACTION
# ============================================================

def extract_complexity(text: str) -> dict:

    complexity_section = extract_section(
        text,
        "Complexity Analysis",
    )

    if not complexity_section:
        return {
            "time": "",
            "space": "",
        }

    time_match = re.search(
        r"(?is)###\s*Time Complexity\s*(.*?)(?=^###\s+|\Z)",
        complexity_section,
        re.MULTILINE,
    )

    space_match = re.search(
        r"(?is)###\s*Space Complexity\s*(.*?)(?=^###\s+|\Z)",
        complexity_section,
        re.MULTILINE,
    )

    return {
        "time": clean_text(
            time_match.group(1)
            if time_match
            else ""
        ).replace("---", "").strip(),

        "space": clean_text(
            space_match.group(1)
            if space_match
            else ""
        ).replace("---", "").strip(),
    }


# ============================================================
# TEST CASE EXTRACTION
# ============================================================

def extract_test_cases(text: str) -> list[dict]:

    test_cases = []

    # --------------------------------------------------------
    # Pattern 1:
    #
    # Input: nums = [...]
    # Output: [...]
    # --------------------------------------------------------

    pattern_1 = re.compile(
        r"(?is)"
        r"(?:Input|Example Input)\s*:\s*(.*?)"
        r"\s*(?:Output|Expected|Example Output)\s*:\s*(.*?)(?=\n\s*(?:Input|Example Input|###|##|\Z))"
    )

    for match in pattern_1.finditer(text):

        input_value = clean_text(
            match.group(1)
        )

        expected_value = clean_text(
            match.group(2)
        )

        if input_value and expected_value:

            test_cases.append(
                {
                    "input": input_value,
                    "expected": expected_value,
                }
            )

    # --------------------------------------------------------
    # Remove duplicates.
    # --------------------------------------------------------

    unique_cases = []

    seen = set()

    for case in test_cases:

        key = (
            case["input"],
            case["expected"],
        )

        if key not in seen:

            seen.add(key)
            unique_cases.append(case)

    return unique_cases


# ============================================================
# EXAMPLE EXTRACTION FOR DISPLAY
# ============================================================

def extract_examples(text: str) -> list[dict]:

    return extract_test_cases(text)


# ============================================================
# PROBLEM PARSER
# ============================================================

def parse_problem_file(
    file_path: Path,
) -> dict | None:

    text = file_path.read_text(
        encoding="utf-8",
        errors="ignore",
    )

    problem_id = extract_field(
        text,
        "Problem ID",
    )

    title = extract_field(
        text,
        "Title",
    )

    difficulty = extract_field(
        text,
        "Difficulty",
    )

    topic = extract_field(
        text,
        "Topic",
    )

    pattern = extract_field(
        text,
        "Pattern",
    )

    # --------------------------------------------------------
    # Skip files that are not actual problem documents.
    # --------------------------------------------------------

    if not problem_id and not title:
        return None

    if not problem_id:
        problem_id = normalize_problem_id(
            title
        )

    if not title:
        title = problem_id.replace(
            "_",
            " ",
        ).title()

    # --------------------------------------------------------
    # Sections
    # --------------------------------------------------------

    problem_section = extract_section(
        text,
        "Problem",
    )

    key_idea_section = extract_section(
        text,
        "Key Idea",
    )

    brute_force_section = extract_section(
        text,
        "Brute Force Approach",
    )

    optimized_section = extract_section(
        text,
        "Optimized Approach",
    )

    common_mistakes_section = extract_section(
        text,
        "Common Mistakes",
    )

    edge_cases_section = extract_section(
        text,
        "Edge Cases",
    )

    interview_section = extract_section(
        text,
        "Interview Explanation",
    )

    retrieval_keywords_section = extract_section(
        text,
        "Retrieval Keywords",
    )

    # --------------------------------------------------------
    # Hints
    # --------------------------------------------------------

    hints = extract_hints(text)

    # --------------------------------------------------------
    # Complexity
    # --------------------------------------------------------

    complexity = extract_complexity(text)

    # --------------------------------------------------------
    # Test cases
    # --------------------------------------------------------

    test_cases = extract_test_cases(text)

    # --------------------------------------------------------
    # Build problem
    # --------------------------------------------------------

    problem = {
        "id": normalize_problem_id(
            problem_id
        ),

        "title": clean_text(
            title
        ),

        "difficulty": clean_text(
            difficulty
        ).lower(),

        "topic": clean_text(
            topic
        ).lower(),

        "pattern": clean_text(
            pattern
        ),

        "description": clean_text(
            problem_section
        ),

        "keyIdea": clean_text(
            key_idea_section
        ),

        "bruteForce": clean_text(
            brute_force_section
        ),

        "optimizedApproach": clean_text(
            optimized_section
        ),

        "commonMistakes": clean_text(
            common_mistakes_section
        ),

        "edgeCases": clean_text(
            edge_cases_section
        ),

        "interviewExplanation": clean_text(
            interview_section
        ),

        "retrievalKeywords": [
            clean_text(line.lstrip("-").strip())
            for line in retrieval_keywords_section.splitlines()
            if line.strip().startswith("-")
            and clean_text(line.lstrip("-").strip())
        ],

        "hints": hints,

        "complexity": complexity,

        "examples": extract_examples(
            text
        ),

        "testCases": test_cases,

        # Starter code is not safely inferable
        # from arbitrary Markdown.
        "starterCode": {
            "java": "",
            "python": "",
            "javascript": "",
        },

        "sourceFile": str(
            file_path.relative_to(BASE_DIR)
        ),
    }

    return problem


# ============================================================
# FIND ALL MARKDOWN FILES
# ============================================================

def find_markdown_files() -> list[Path]:

    files = []

    for path in BASE_DIR.rglob("*.md"):

        parts = set(
            path.parts
        )

        if parts.intersection(
            EXCLUDED_DIRS
        ):
            continue

        files.append(path)

    return sorted(files)


# ============================================================
# BUILD CATALOG
# ============================================================

def build_catalog():

    markdown_files = find_markdown_files()

    print(
        f"Found {len(markdown_files)} Markdown files."
    )

    problems_by_id = {}

    skipped = 0

    for file_path in markdown_files:

        try:

            problem = parse_problem_file(
                file_path
            )

            if not problem:
                skipped += 1
                continue

            problem_id = problem["id"]

            # ------------------------------------------------
            # Multiple MD files may describe the same problem.
            # Keep the most complete record.
            # ------------------------------------------------

            if problem_id not in problems_by_id:

                problems_by_id[problem_id] = problem

            else:

                existing = problems_by_id[problem_id]

                for key in [
                    "description",
                    "keyIdea",
                    "bruteForce",
                    "optimizedApproach",
                    "commonMistakes",
                    "edgeCases",
                    "interviewExplanation",
                    "hints",
                    "examples",
                    "testCases",
                ]:

                    current_value = problem.get(key)
                    existing_value = existing.get(key)

                    if isinstance(current_value, list):

                        if len(current_value) > len(
                            existing_value or []
                        ):
                            existing[key] = current_value

                    elif (
                        isinstance(current_value, str)
                        and len(current_value)
                        > len(existing_value or "")
                    ):

                        existing[key] = current_value

        except Exception as exc:

            skipped += 1

            print(
                f"Skipping {file_path}: {exc}"
            )

    # --------------------------------------------------------
    # Sort problems alphabetically.
    # --------------------------------------------------------

    problems = sorted(
        problems_by_id.values(),
        key=lambda item: item["title"].lower(),
    )

    # --------------------------------------------------------
    # Create output directory.
    # --------------------------------------------------------

    OUTPUT_FILE.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    # --------------------------------------------------------
    # Write JSON.
    # --------------------------------------------------------

    OUTPUT_FILE.write_text(
        json.dumps(
            problems,
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    # --------------------------------------------------------
    # Statistics.
    # --------------------------------------------------------

    print(
        f"Generated {len(problems)} problems."
    )

    print(
        f"Skipped {skipped} files."
    )

    print(
        f"Output: {OUTPUT_FILE}"
    )

    executable_count = sum(
        1
        for problem in problems
        if problem.get("testCases")
    )

    print(
        f"Problems with executable test cases: "
        f"{executable_count}"
    )


# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":
    build_catalog()