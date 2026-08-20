const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8000'


// ============================================================
// RUN / SUBMIT CODE
// ============================================================

export async function runCode({
  problemId,
  language,
  code,
  testCases,
  action = 'run',
  userId = null
}) {

  const response = await fetch(
    `${API_BASE_URL}/api/submissions/run`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        problem_id: problemId,
        language,
        action,
        user_id: userId,
        code,
        test_cases: testCases
      })
    }
  )


  if (!response.ok) {

    let message =
      `Code execution failed with status ${response.status}`

    try {

      const errorData =
        await response.json()

      if (errorData?.detail) {
        message = errorData.detail
      }

    } catch {
      // Keep default message.
    }

    throw new Error(message)
  }


  return await response.json()
}


// ============================================================
// GET COMPLETED PROBLEMS
// ============================================================

export async function getCompletedProblems(
  userId = null
) {

  const url =
    userId
      ? `${API_BASE_URL}/api/submissions/completed?user_id=${encodeURIComponent(userId)}`
      : `${API_BASE_URL}/api/submissions/completed`


  const response =
    await fetch(url)


  if (!response.ok) {

    throw new Error(
      `Failed to load completed problems (${response.status})`
    )

  }


  return await response.json()

}


// ============================================================
// GET LATEST SAVED CODE
// ============================================================

export async function getSavedCode({
  userId,
  problemId,
  language
}) {

  if (
    !userId ||
    !problemId ||
    !language
  ) {

    return {
      code: null
    }

  }


  const params =
    new URLSearchParams({

      user_id:
        String(userId),

      problem_id:
        String(problemId),

      language:
        String(language)

    })


  const response =
    await fetch(
      `${API_BASE_URL}/api/submissions/saved-code?${params.toString()}`
    )


  if (!response.ok) {

    let message =
      `Failed to load saved code (${response.status})`

    try {

      const errorData =
        await response.json()

      if (errorData?.detail) {
        message =
          errorData.detail
      }

    } catch {
      // Keep default message.
    }


    throw new Error(message)

  }


  return await response.json()

}