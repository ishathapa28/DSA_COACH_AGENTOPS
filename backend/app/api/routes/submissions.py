from fastapi import APIRouter, HTTPException

from app.schemas.submission import (
    RunCodeRequest,
    RunCodeResponse,
)

from app.services.java_runner import run_java_code
from app.services.python_runner import run_python_code
from app.services.javascript_runner import run_javascript_code


router = APIRouter(
    prefix="/api/submissions",
    tags=["Submissions"],
)


@router.post(
    "/run",
    response_model=RunCodeResponse,
)
async def run_code(
    request: RunCodeRequest,
):

    if not request.test_cases:

        raise HTTPException(
            status_code=400,
            detail="No test cases were provided.",
        )

    test_cases = [
        test_case.model_dump()
        for test_case in request.test_cases
    ]

    # --------------------------------------------------------
    # JAVA
    # --------------------------------------------------------

    if request.language == "java":

        result = run_java_code(
            code=request.code,
            test_cases=test_cases,
        )

    # --------------------------------------------------------
    # PYTHON
    # --------------------------------------------------------

    elif request.language == "python":

        result = run_python_code(
            code=request.code,
            test_cases=test_cases,
        )

    # --------------------------------------------------------
    # JAVASCRIPT
    # --------------------------------------------------------

    elif request.language == "javascript":

        result = run_javascript_code(
            code=request.code,
            test_cases=test_cases,
        )

    else:

        raise HTTPException(
            status_code=400,
            detail="Unsupported programming language.",
        )

    return RunCodeResponse(
        **result
    )