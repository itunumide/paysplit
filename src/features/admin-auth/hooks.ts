import { useMutation } from '@tanstack/react-query'
import { setAdminToken } from '../../lib/admin-api'
import { adminLogin, type AdminLoginBody } from './api'

export function useAdminLogin() {
  return useMutation({
    mutationFn: async (body: AdminLoginBody) => {
      const res = await adminLogin(body)
      if (!res.accessToken) throw new Error('Sign-in failed. Try again.')
      setAdminToken(res.accessToken, body.rememberMe)
      return res
    },
  })
}
