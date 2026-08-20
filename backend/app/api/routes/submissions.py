from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.schemas.submission import (
    RunCodeRequest,
    RunCodeResponse,
)

from app.services.java_runner import run_java_code
from app.services.python_runner import run_python_code
from app.services.javascript_runner import run_javascript_code

from app.database.database import SessionLocal
from app.models.submission import Submission


router = APIRouter(
    prefix="/api/submissions",
    tags=["Submissions"],
)


# ============================================================
# RUN / SUBMIT CODE
# ============================================================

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


    # ========================================================
    # SAVE SUBMISSION ONLY WHEN USER CLICKS SUBMIT
    # ========================================================

    if request.action == "submit":

        db = SessionLocal()

        try:

            submission = Submission(
                user_id=request.user_id,
                problem_id=request.problem_id,
                language=request.language,
                code=request.code,
                status=result["status"],
                passed=result["status"] == "passed",
            )


            db.add(submission)

            db.commit()

        finally:

            db.close()


    return RunCodeResponse(
        **result
    )


# ============================================================
# GET COMPLETED PROBLEMS
# ============================================================

@router.get("/completed")
async def get_completed_problems(
    user_id: str | None = None,
):

    db = SessionLocal()

    try:

        if user_id:

            rows = db.execute(
                text(
                    """
                    SELECT DISTINCT problem_id
                    FROM submissions
                    WHERE user_id = :user_id
                      AND passed = TRUE
                    """
                ),
                {
                    "user_id": user_id,
                },
            ).fetchall()

        else:

            rows = db.execute(
                text(
                    """
                    SELECT DISTINCT problem_id
                    FROM submissions
                    WHERE passed = TRUE
                    """
                )
            ).fetchall()


        return {
            "completed_problem_ids": [
                row[0]
                for row in rows
            ]
        }


    finally:

        db.close()


# ============================================================
# GET PROGRESS
# ============================================================

@router.get("/progress")
async def get_progress(
    user_id: str | None = None,
):

    """
    Return raw submission history for the logged-in user.
    """

    if not user_id:

        return {
            "submissions": []
        }


    db = SessionLocal()

    try:

        rows = db.execute(
            text(
                """
                SELECT
                    id,
                    problem_id,
                    language,
                    status,
                    passed,
                    created_at
                FROM submissions
                WHERE user_id = :user_id
                ORDER BY created_at DESC
                """
            ),
            {
                "user_id": user_id
            }
        ).fetchall()


        submissions = []


        for row in rows:

            submissions.append(
                {
                    "id": row[0],
                    "problem_id": row[1],
                    "language": row[2],
                    "status": row[3],
                    "passed": bool(row[4]),
                    "created_at": (
                        row[5].isoformat()
                        if row[5]
                        else None
                    )
                }
            )


        return {
            "submissions": submissions
        }


    finally:

        db.close()


# ============================================================
# GET LATEST SAVED CODE
# ============================================================

@router.get("/saved-code")
async def get_saved_code(
    user_id: str | None = None,
    problem_id: str | None = None,
    language: str | None = None,
):

    """
    Return the most recently submitted code for a specific
    user, problem, and programming language.
    """

    if (
        not user_id or
        not problem_id or
        not language
    ):

        return {
            "code": None
        }


    db = SessionLocal()

    try:

        row = db.execute(
            text(
                """
                SELECT
                    code
                FROM submissions
                WHERE user_id = :user_id
                  AND problem_id = :problem_id
                  AND language = :language
                ORDER BY created_at DESC, id DESC
                LIMIT 1
                """
            ),
            {
                "user_id":
                    user_id,

                "problem_id":
                    problem_id,

                "language":
                    language,
            }
        ).fetchone()


        if not row:

            return {
                "code": None
            }


        return {
            "code": row[0]
        }


    finally:

        db.close()