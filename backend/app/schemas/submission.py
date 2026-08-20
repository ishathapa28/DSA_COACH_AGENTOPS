from typing import Literal

from pydantic import BaseModel, Field


class TestCase(BaseModel):
    input: str = Field(..., min_length=1)
    expected: str


class RunCodeRequest(BaseModel):

    problem_id: str = Field(
        ...,
        min_length=1,
    )

    language: Literal[
        "java",
        "python",
        "javascript",
    ] = "java"

    action: Literal[
        "run",
        "submit",
    ] = "run"

    user_id: str | None = None

    code: str = Field(
        ...,
        min_length=1,
        max_length=50000,
    )

    test_cases: list[TestCase] = Field(
        default_factory=list,
    )


class TestCaseResult(BaseModel):
    passed: bool
    input: str
    expected: str
    actual: str | None = None
    error: str | None = None


class RunCodeResponse(BaseModel):

    success: bool

    status: Literal[
        "passed",
        "failed",
        "compile_error",
        "runtime_error",
        "timeout",
        "error",
    ]

    results: list[TestCaseResult] = Field(
        default_factory=list,
    )

    message: str | None = None