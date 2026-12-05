import { api } from '@/api/client'
import type { Channel, ChannelPrefs, Income, NotifKey, NotificationPrefs, Profile, WalletItem } from './types'

/* The OpenAPI spec doesn't define response bodies, so these normalisers accept the likely shapes.
   If your real responses differ, this is the only file to adjust. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any
const KEYS: NotifKey[] = ['salaryReceived', 'splitCompleted', 'transferUpdates', 'accountUpdates']

export function toPrefs(d: Any): NotificationPrefs {
  const one = (c: Any): ChannelPrefs => Object.fromEntries(KEYS.map((k) => [k, !!c?.[k]])) as ChannelPrefs
  return { push: one(d?.push), sms: one(d?.sms), email: one(d?.email) }
}

function toProfile(d: Any): Profile {
  const u = d.user ?? d
  const a = d.accountDetails ?? d.salaryAccount ?? null
  const inc = d.income ?? null
  const num = a?.accountNumber ?? a?.accountNumbers?.[0]?.accountNumber ?? a?.accountNumbers?.[0]
  const tier = d.tier ?? u.tier
  return {
    firstName: u.firstName ?? '',
    lastName: u.lastName ?? '',
    email: u.email ?? '',
    phoneNumber: u.phoneNumber ?? u.phone ?? '',
    profileImageUrl: u.profileImageUrl ?? d.profileImageUrl ?? null,
    tier: typeof tier === 'number' ? `Tier ${tier}` : tier ?? '',
    accountId: d.accountId ?? u.accountId ?? '',
    memberSince: d.memberSince ?? u.memberSince ?? u.createdAt,
    kycApproved: Boolean(d.kycApproved ?? u.kycApproved ?? (d.kycStatus ?? u.kycStatus) === 'approved'),
    passwordUpdatedAt: d.passwordUpdatedAt ?? u.passwordUpdatedAt,
    account: num ? { accountNumber: String(num), accountName: a.accountName ?? `${u.firstName} ${u.lastName}`, bankName: a.bankName ?? a.bank ?? '' } : null,
    income: inc ? { employerName: inc.employerName ?? '', monthlyAmount: Number(inc.monthlyAmount ?? 0), paydayDay: Number(inc.paydayDay ?? 1) } : null,
    notifications: toPrefs(d.notificationPreferences ?? u.notificationPreferences),
  }
}

export const fetchProfile = async () => toProfile((await api.get('/users/me/profile')).data)

export const updatePersonal = async (body: { firstName?: string; lastName?: string; phoneNumber?: string }) =>
  (await api.patch('/users/me', body)).data

export const saveIncome = async (body: Income) => (await api.put('/setup/income', body)).data

export const saveNotificationPrefs = async (body: Partial<Record<Channel, Partial<ChannelPrefs>>>) =>
  toPrefs((await api.put('/users/me/notification-preferences', body)).data)

export async function uploadProfileImage(file: File): Promise<string | null> {
  const form = new FormData()
  form.append('image', file)
  const { data } = await api.put<Any>('/users/me/profile-image', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data?.profileImageUrl ?? null
}
export const removeProfileImage = async () => { await api.delete('/users/me/profile-image') }

export async function changePassword(body: { currentPassword: string; newPassword: string; confirmPassword: string }): Promise<string | null> {
  const { data } = await api.post<Any>('/auth/password/change', body)
  return data?.accessToken ?? data?.token ?? null
}

export async function fetchWallets(): Promise<WalletItem[]> {
  const { data } = await api.get<Any>('/wallets')
  const list: Any[] = Array.isArray(data) ? data : data?.items ?? data?.data ?? []
  return list.map((w) => ({
    id: w.id, name: w.name, category: w.category?.name ?? w.categoryName ?? w.category ?? '',
    balance: w.balance ?? w.availableBalance ?? 0, accent: w.accentColor ?? 'blue',
  }))
}