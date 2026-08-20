import json
import re
import subprocess
import tempfile
from pathlib import Path


NODE_TIMEOUT = 5


def split_arguments(text: str):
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

        if char in ("'", '"', "`"):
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
        r"function\s+(\w+)\s*\(([^)]*)\)"
    )

    match = pattern.search(code)

    if not match:
        raise ValueError(
            "Could not detect a JavaScript function in the submitted code."
        )

    function_name = match.group(1)

    parameter_string = match.group(2).strip()

    parameters = []

    if parameter_string:

        for parameter in split_arguments(parameter_string):

            parameter = parameter.strip()

            if parameter:
                parameters.append(
                    parameter
                )

    return {
        "name": function_name,
        "parameters": parameters,
    }


def parse_input(input_string: str):
    values = {}

    for part in split_arguments(
        input_string.strip()
    ):

        if "=" not in part:
            continue

        name, value = part.split("=", 1)

        values[name.strip()] = value.strip()

    return values


def javascript_literal(value: str):
    value = value.strip()

    if value.lower() == "true":
        return "true"

    if value.lower() == "false":
        return "false"

    if value.lower() == "null":
        return "null"

    return value


def normalize_output(output: str):
    output = output.strip()

    if not output:
        return ""

    try:

        parsed = json.loads(output)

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
            javascript_literal(
                values[parameter]
            )
        )

    argument_string = ", ".join(arguments)

    return f"""
const result = {function_name}(
    {argument_string}
);

console.log(
    JSON.stringify(result)
);
"""


def run_javascript_code(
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

                script_file = (
                    temp_path /
                    f"solution_{index}.js"
                )

                script_file.write_text(
                    full_code,
                    encoding="utf-8",
                )

                process = subprocess.run(
                    [
                        "node",
                        str(script_file),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=NODE_TIMEOUT,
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