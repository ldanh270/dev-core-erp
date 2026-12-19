import axios from "axios"

interface IChatApiErrorResponse {
  error?: {
    message?: string
  }
}

/**
 * Returns a server-provided chat error message when available, otherwise the caller's fallback.
 */
export const getChatApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError<IChatApiErrorResponse>(error)) return fallback
  return error.response?.data.error?.message ?? fallback
}
