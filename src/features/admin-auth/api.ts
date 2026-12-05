import { adminApi } from '../../lib/admin-api'

export interface AdminLoginBody { email: string; password: string; rememberMe: boolean }
export interface AdminUser { id?: string; firstName?: string; lastName?: string; email?: string }

export async function adminLogin(body: AdminLoginBody): Promise<{ accessToken: string; user: AdminUser | null }> {
  const { data } = await adminApi.post('/admin/auth/login', body)
  return { accessToken: data.accessToken ?? data.token, user: data.user ?? null }
}
