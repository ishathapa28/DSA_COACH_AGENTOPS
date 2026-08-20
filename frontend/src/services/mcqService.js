// ============================================================
// MCQ SERVICE
// ============================================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'


// ============================================================
// GET MCQ FROM MCQ AGENT
// ============================================================

export async function getMCQ({
  topic = 'DSA',
  difficulty = 'Mixed',
  language = 'java',
  conversation = [],
  thread_id = null
} = {}) {

  const prompt = `
Generate one ${difficulty === 'Mixed' ? '' : difficulty + ' '}DSA multiple-choice question.

Topic:
${topic}

Requirements:
- Exactly 4 options
- Options must be A, B, C, D
- Include the correct answer
- Include a clear explanation
- Include topic
- Include difficulty
- Return ONLY valid JSON
- Do not use markdown code fences

JSON format:

{
  "id": "unique-id",
  "question": "Question text",
  "options": [
    {
      "key": "A",
      "text": "Option A"
    },
    {
      "key": "B",
      "text": "Option B"
    },
    {
      "key": "C",
      "text": "Option C"
    },
    {
      "key": "D",
      "text": "Option D"
    }
  ],
  "correct_answer": "A",
  "explanation": "Explanation",
  "topic": "${topic}",
  "difficulty": "${difficulty === 'Mixed' ? 'Medium' : difficulty}"
}
`


  const response =
    await fetch(
      `${API_BASE_URL}/api/coach/ask`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({

          message: prompt,

          mode: 'mcq',

          language,

          code: '',

          problem: null,

          conversation,

          thread_id

        })
      }
    )


  if (!response.ok) {

    let message =
      `MCQ request failed with status ${response.status}`

    try {

      const errorData =
        await response.json()

      if (errorData?.detail) {
        message = errorData.detail
      }

    } catch {
      // Keep default error.
    }

    throw new Error(message)
  }


  const data =
    await response.json()


  if (!data?.answer) {

    throw new Error(
      'MCQ Agent returned an empty response.'
    )

  }


  // ----------------------------------------------------------
  // Parse JSON returned by the agent
  // ----------------------------------------------------------

  let answer =
    data.answer


  if (typeof answer !== 'string') {

    answer =
      JSON.stringify(answer)

  }


  answer =
    answer.trim()


  // Remove accidental markdown fences if Gemini adds them.
  answer =
    answer.replace(
      /^```(?:json)?\s*/i,
      ''
    )

  answer =
    answer.replace(
      /\s*```$/i,
      ''
    )


  let mcq

  try {

    mcq =
      JSON.parse(answer)

  } catch (error) {

    console.error(
      'Failed to parse MCQ Agent response:',
      answer
    )

    throw new Error(
      'MCQ Agent returned an invalid MCQ format.'
    )

  }


  // ----------------------------------------------------------
  // Validate minimum structure
  // ----------------------------------------------------------

  if (
    !mcq.question ||
    !Array.isArray(mcq.options) ||
    mcq.options.length !== 4 ||
    !mcq.correct_answer
  ) {

    throw new Error(
      'MCQ Agent returned an incomplete question.'
    )

  }


  return {

    ...mcq,

    thread_id:
      data.thread_id || thread_id

  }

}