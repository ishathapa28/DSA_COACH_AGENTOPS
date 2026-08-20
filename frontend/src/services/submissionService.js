const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'


export async function runCode({
  problemId,
  language,
  code,
  testCases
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