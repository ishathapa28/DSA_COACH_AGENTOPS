const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8000'


export async function getProgress(userId) {

  if (!userId) {

    return {
      submissions: []
    }

  }


  const response = await fetch(
    `${API_BASE_URL}/api/submissions/progress?user_id=${encodeURIComponent(userId)}`
  )


  if (!response.ok) {

    let message =
      `Failed to load progress (${response.status})`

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


  return await response.json()

}