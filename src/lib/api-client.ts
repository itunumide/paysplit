import axios from 'axios'
import type { AxiosError } from 'axios'
import { ApiError } from './api'

export interface AuthApiOptions {
  baseURL?: string
  getToken: () => string | null
  errorMessages?: Record<string, string>
  onUnauthenticated?: (err: AxiosError<{ code?: string; message?: string | string[] }>) => void
}

export function createAuthApi({
  baseURL,
  getToken,
  errorMessages = {},
  onUnauthenticated,
}: AuthApiOptions) {
  const client = axios.create({ baseURL })

  client.interceptors.request.use((config) => {
    const token = getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  client.interceptors.response.use(
    (res) => res,
    (err: AxiosError<{ code?: string; message?: string | string[] }>) => {
      const status = err.response?.status
      const data = err.response?.data
      const code = data?.code
      const raw = Array.isArray(data?.message) ? data?.message[0] : data?.message
      const message = (code && errorMessages[code]) || raw || 'Something went wrong. Try again.'

      if ((status === 401 || status === 403) && onUnauthenticated) {
        onUnauthenticated(err)
      }

      return Promise.reject(new ApiError(message, code, status))
    },
  )

  return client
}
