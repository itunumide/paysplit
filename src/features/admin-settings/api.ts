import { adminApi } from '@/lib/admin-api'

const ADMIN_PASSWORD_ENDPOINT = '/auth/password/change'

export interface AdminProfile {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  roleLabel: string
  accountId: string
  createdAt?: string
  passwordUpdatedAt?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any
const humanize = (s: string) => s.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export async function fetchAdminProfile(): Promise<AdminProfile> {
  const { data } = await adminApi.get<Any>('/admin/me')
  const u = data?.user ?? data?.admin ?? data
  return {
    firstName: u.firstName ?? '',
    lastName: u.lastName ?? '',
    email: u.email ?? '',
    phoneNumber: u.phoneNumber ?? u.phone ?? '',
    roleLabel: u.roleLabel ?? (u.role ? humanize(String(u.role)) : 'Admin'),
    accountId: u.accountId ?? u.email ?? '',
    createdAt: u.createdAt ?? u.created,
    passwordUpdatedAt: u.passwordUpdatedAt,
  }
}

export const updateAdminProfile = async (body: { firstName: string; lastName: string; phoneNumber: string }) =>
  (await adminApi.patch('/admin/me', body)).data

export async function changeAdminPassword(
  body: { currentPassword: string; newPassword: string; confirmPassword: string },
): Promise<string | null> {
  const { data } = await adminApi.post<Any>(ADMIN_PASSWORD_ENDPOINT, body)
  return data?.accessToken ?? data?.token ?? null
}
