import re
import subprocess
import tempfile
from pathlib import Path


JAVA_TIMEOUT = 5


def extract_method(code: str):
    """
    Extracts a simple Java method signature.

    Example:

    public int[] twoSum(int[] nums, int target)

    Returns:

    {
        "return_type": "int[]",
        "name": "twoSum",
        "parameters": [
            ("int[]", "nums"),
            ("int", "target")
        ]
    }
    """

    pattern = re.compile(
        r"(?:public\s+|private\s+|protected\s+)?"
        r"(?:static\s+)?"
        r"([\w\[\]]+)\s+"
        r"(\w+)"
        r"\s*\(([^)]*)\)"
    )

    match = pattern.search(code)

    if not match:
        raise ValueError(
            "Could not detect a Java method in the submitted code."
        )

    return_type = match.group(1)
    method_name = match.group(2)
    parameter_string = match.group(3).strip()

    parameters = []

    if parameter_string:
        for parameter in parameter_string.split(","):
            parts = parameter.strip().split()

            if len(parts) < 2:
                raise ValueError(
                    f"Could not parse parameter: {parameter}"
                )

            parameter_type = " ".join(parts[:-1])
            parameter_name = parts[-1]

            parameters.append(
                (parameter_type, parameter_name)
            )

    return {
        "return_type": return_type,
        "name": method_name,
        "parameters": parameters,
    }


def parse_input(input_string: str):
    """
    Converts:

    nums = [2, 7, 11, 15], target = 9

    into:

    {
        "nums": "[2, 7, 11, 15]",
        "target": "9"
    }
    """

    values = {}

    parts = re.split(
        r",\s*(?=[A-Za-z_]\w*\s*=)",
        input_string.strip()
    )

    for part in parts:

        if "=" not in part:
            continue

        name, value = part.split("=", 1)

        values[name.strip()] = value.strip()

    return values


def java_literal(value: str, java_type: str):
    """
    Converts test-case values into Java literals.
    """

    value = value.strip()
    java_type = java_type.strip()

    # --------------------------------------------------------
    # Scalar types
    # --------------------------------------------------------

    if java_type == "int":
        return value

    if java_type == "long":
        return f"{value}L"

    if java_type == "double":
        return value

    if java_type == "float":
        return f"{value}f"

    if java_type == "boolean":
        return value.lower()

    # --------------------------------------------------------
    # String
    # --------------------------------------------------------

    if java_type == "String":
        if value.startswith('"') and value.endswith('"'):
            return value

        return '"' + value.replace('"', '\\"') + '"'

    # --------------------------------------------------------
    # Array types
    # --------------------------------------------------------

    if java_type == "int[]":
        return f"new int[]{{{value.strip('[]')}}}"

    if java_type == "long[]":
        return f"new long[]{{{value.strip('[]')}}}"

    if java_type == "double[]":
        return f"new double[]{{{value.strip('[]')}}}"

    if java_type == "float[]":
        return f"new float[]{{{value.strip('[]')}}}"

    if java_type == "boolean[]":
        return f"new boolean[]{{{value.strip('[]')}}}"

    raise ValueError(
        f"Unsupported Java parameter type: {java_type}"
    )


def normalize_output(output: str):
    """
    Makes Java output easier to compare with expected values.
    """

    output = output.strip()

    # Java Arrays.toString() already produces:
    # [0, 1]
    return output


def create_runner(
    method_name: str,
    parameters,
    test_input: str
):
    """
    Generates a temporary Main.java that invokes
    the user's Solution method.
    """

    input_values = parse_input(test_input)

    arguments = []

    for parameter_type, parameter_name in parameters:

        if parameter_name not in input_values:
            raise ValueError(
                f"Missing input for parameter '{parameter_name}'."
            )

        arguments.append(
            java_literal(
                input_values[parameter_name],
                parameter_type
            )
        )

    argument_string = ", ".join(arguments)

    if not parameters:
        argument_string = ""

    return f"""
import java.util.*;

public class Main {{

    public static void main(String[] args) {{

        Solution solution = new Solution();

        Object result = solution.{method_name}(
            {argument_string}
        );

        if (result instanceof int[]) {{
            System.out.println(
                Arrays.toString((int[]) result)
            );
        }}
        else if (result instanceof long[]) {{
            System.out.println(
                Arrays.toString((long[]) result)
            );
        }}
        else if (result instanceof double[]) {{
            System.out.println(
                Arrays.toString((double[]) result)
            );
        }}
        else if (result instanceof boolean[]) {{
            System.out.println(
                Arrays.toString((boolean[]) result)
            );
        }}
        else {{
            System.out.println(result);
        }}
    }}
}}
"""


def run_java_code(
    code: str,
    test_cases: list[dict]
):
    """
    Compile and execute Java code against all test cases.
    """

    try:
        method = extract_method(code)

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

        solution_file = temp_path / "Solution.java"
        solution_file.write_text(
            code,
            encoding="utf-8"
        )

        # -----------------------------------------------
        # Compile Solution
        # -----------------------------------------------

        compile_process = subprocess.run(
            [
                "javac",
                "Solution.java"
            ],
            cwd=temp_path,
            capture_output=True,
            text=True,
            timeout=JAVA_TIMEOUT
        )

        if compile_process.returncode != 0:

            return {
                "success": False,
                "status": "compile_error",
                "results": [],
                "message": compile_process.stderr.strip(),
            }

        # -----------------------------------------------
        # Execute each test case
        # -----------------------------------------------

        for test_case in test_cases:

            try:

                runner_code = create_runner(
                    method["name"],
                    method["parameters"],
                    test_case["input"]
                )

                runner_file = temp_path / "Main.java"

                runner_file.write_text(
                    runner_code,
                    encoding="utf-8"
                )

                runner_compile = subprocess.run(
                    [
                        "javac",
                        "Main.java"
                    ],
                    cwd=temp_path,
                    capture_output=True,
                    text=True,
                    timeout=JAVA_TIMEOUT
                )

                if runner_compile.returncode != 0:

                    results.append({
                        "passed": False,
                        "input": test_case["input"],
                        "expected": test_case["expected"],
                        "actual": None,
                        "error": runner_compile.stderr.strip(),
                    })

                    continue

                run_process = subprocess.run(
                    [
                        "java",
                        "Main"
                    ],
                    cwd=temp_path,
                    capture_output=True,
                    text=True,
                    timeout=JAVA_TIMEOUT
                )

                if run_process.returncode != 0:

                    results.append({
                        "passed": False,
                        "input": test_case["input"],
                        "expected": test_case["expected"],
                        "actual": None,
                        "error": run_process.stderr.strip(),
                    })

                    continue

                actual = normalize_output(
                    run_process.stdout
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

    all_passed = all(
        result["passed"]
        for result in results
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