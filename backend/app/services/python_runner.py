import ast
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path


PYTHON_TIMEOUT = 5


def split_arguments(text: str):
    """
    Split function parameters / test-case assignments while
    respecting brackets and quoted strings.
    """

    parts = []
    current = []

    square = 0
    curly = 0
    paren = 0

    quote = None
    escape = False

    for char in text:

        if quote:

            current.append(char)

            if escape:
                escape = False

            elif char == "\\":
                escape = True

            elif char == quote:
                quote = None

            continue

        if char in ("'", '"'):
            quote = char
            current.append(char)
            continue

        if char == "[":
            square += 1

        elif char == "]":
            square -= 1

        elif char == "{":
            curly += 1

        elif char == "}":
            curly -= 1

        elif char == "(":
            paren += 1

        elif char == ")":
            paren -= 1

        if char == "," and square == 0 and curly == 0 and paren == 0:
            parts.append("".join(current).strip())
            current = []
        else:
            current.append(char)

    if current:
        parts.append("".join(current).strip())

    return parts


def extract_function(code: str):
    pattern = re.compile(
        r"def\s+(\w+)\s*\(([^)]*)\)\s*:"
    )

    match = pattern.search(code)

    if not match:
        raise ValueError(
            "Could not detect a Python function in the submitted code."
        )

    function_name = match.group(1)

    parameter_string = match.group(2).strip()

    parameters = []

    if parameter_string:

        for parameter in split_arguments(parameter_string):

            parameter = parameter.strip()

            # Remove type annotations and defaults.
            parameter = parameter.split(":", 1)[0]
            parameter = parameter.split("=", 1)[0]

            parameter = parameter.strip()

            if parameter:
                parameters.append(parameter)

    return {
        "name": function_name,
        "parameters": parameters,
    }


def parse_input(input_string: str):
    """
    Converts:

    nums = [2, 7, 11, 15], target = 9

    into:

    {
        "nums": [2, 7, 11, 15],
        "target": 9
    }
    """

    values = {}

    for part in split_arguments(input_string.strip()):

        if "=" not in part:
            continue

        name, value = part.split("=", 1)

        name = name.strip()
        value = value.strip()

        try:
            values[name] = ast.literal_eval(value)
        except Exception:
            values[name] = value

    return values


def normalize_output(output: str):
    output = output.strip()

    if not output:
        return ""

    try:
        parsed = ast.literal_eval(output)

        return json.dumps(
            parsed,
            separators=(",", ":"),
        )

    except Exception:
        return (
            output
            .replace(" ", "")
            .replace("\n", "")
            .lower()
        )


def build_runner_code(
    function_name: str,
    parameters: list[str],
    values: dict,
):
    arguments = []

    for parameter in parameters:

        if parameter not in values:
            raise ValueError(
                f"Missing input for parameter '{parameter}'."
            )

        arguments.append(
            repr(values[parameter])
        )

    argument_string = ", ".join(arguments)

    return f"""
import json

result = {function_name}({argument_string})

print(
    json.dumps(
        result,
        separators=(",", ":")
    )
)
"""


def run_python_code(
    code: str,
    test_cases: list[dict],
):
    try:
        function = extract_function(code)

    except Exception as exc:

        return {
            "success": False,
            "status": "error",
            "results": [],
            "message": str(exc),
        }

    results = []

    with tempfile.TemporaryDirectory() as temp_dir:

        temp_path = Path(temp_dir)

        for index, test_case in enumerate(test_cases):

            try:

                input_values = parse_input(
                    test_case["input"]
                )

                runner_code = build_runner_code(
                    function["name"],
                    function["parameters"],
                    input_values,
                )

                full_code = (
                    code
                    + "\n\n"
                    + runner_code
                )

                script_file = temp_path / f"solution_{index}.py"

                script_file.write_text(
                    full_code,
                    encoding="utf-8",
                )

                process = subprocess.run(
                    [
                        sys.executable,
                        str(script_file),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=PYTHON_TIMEOUT,
                    cwd=temp_path,
                )

                if process.returncode != 0:

                    results.append({
                        "passed": False,
                        "input": test_case["input"],
                        "expected": test_case["expected"],
                        "actual": None,
                        "error": process.stderr.strip(),
                    })

                    continue

                actual = normalize_output(
                    process.stdout
                )

                expected = normalize_output(
                    test_case["expected"]
                )

                passed = actual == expected

                results.append({
                    "passed": passed,
                    "input": test_case["input"],
                    "expected": expected,
                    "actual": actual,
                    "error": None,
                })

            except subprocess.TimeoutExpired:

                results.append({
                    "passed": False,
                    "input": test_case["input"],
                    "expected": test_case["expected"],
                    "actual": None,
                    "error": "Execution timed out.",
                })

            except Exception as exc:

                results.append({
                    "passed": False,
                    "input": test_case["input"],
                    "expected": test_case["expected"],
                    "actual": None,
                    "error": str(exc),
                })

    all_passed = (
        bool(results)
        and all(
            result["passed"]
            for result in results
        )
    )

    return {
        "success": all_passed,
        "status": (
            "passed"
            if all_passed
            else "failed"
        ),
        "results": results,
        "message": (
            "All test cases passed."
            if all_passed
            else "One or more test cases failed."
        ),
    }