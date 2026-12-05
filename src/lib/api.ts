import { isAxiosError } from 'axios'

interface ApiErrorBody {
  message?: string | string[]
  code?: string
}

export class ApiError extends Error {
  code?: string
  status?: number
  constructor(message: string, code?: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export function errorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    const msg = error.response?.data?.message
    if (Array.isArray(msg)) return msg.join(', ')
    if (msg) return msg
    if (!error.response) return 'Network error. Check your connection.'
  }
  return 'Something went wrong. Please try again.'
}
