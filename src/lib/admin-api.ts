import { createTokenStorage } from './token-storage'
import { createAuthApi } from './api-client'

const { get: getAdminToken, set: setAdminToken, clear: clearAdminToken, remember } = createTokenStorage(
  'paysplit_admin_token',
)

export { getAdminToken, setAdminToken, clearAdminToken }

export const refreshAdminToken = (token: string) => setAdminToken(token, remember())

const MESSAGES: Record<string, string> = {
  INVALID_PHONE: 'Enter a valid phone number.',
  INVALID_CURRENT_PASSWORD: 'Your current password is incorrect.',
  PASSWORD_UNCHANGED: 'Choose a password you haven’t used for this account.',
  ADMIN_USER_NOT_FOUND: 'That user no longer exists.',
  SALARY_PAYMENT_NOT_FOUND: 'That salary payment no longer exists.',
  TRANSACTION_NOT_FOUND: 'That transaction no longer exists.',
}

export const adminApi = createAuthApi({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  getToken: getAdminToken,
  errorMessages: MESSAGES,
  onUnauthenticated: (err) => {
    const status = err.response?.status
    const isLogin = err.config?.url?.includes('/admin/auth/login')
    const code = err.response?.data?.code
    const keepSession = isLogin || code === 'INVALID_CURRENT_PASSWORD' || err.config?.url?.includes('/password/change')

    if ((status === 401 || status === 403) && !keepSession) {
      clearAdminToken()
      if (!location.pathname.startsWith('/admin/login')) location.assign('/admin/login')
    }
  },
})
