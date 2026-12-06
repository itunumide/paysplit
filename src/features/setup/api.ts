import { api } from '@/api/client'
import type { Income, Option, SetupProgress } from './types'

/* The OpenAPI spec doesn't define response bodies, so these normalisers accept the
   likely shapes. If your real responses differ, this is the only file to adjust. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any
const list = (d: Any): Any[] => (Array.isArray(d) ? d : d?.items ?? d?.data ?? d?.results ?? [])

export async function fetchProgress(): Promise<SetupProgress> {
  const { data } = await api.get<Any>('/setup/progress')
  const checklist: Any[] = list(data.setupChecklist)
  const done = (c: Any) => Boolean(c.completed ?? c.done ?? c.isComplete ?? c.status === 'completed')
  const first = checklist.findIndex((c) => !done(c))
  const percent = Number(data.progress?.percent ?? (checklist.length ? (checklist.filter(done).length / checklist.length) * 100 : 0))
  return { percent, complete: percent >= 100 || (checklist.length > 0 && first === -1), startStep: first === -1 ? 0 : Math.min(first, 3) }
}

export async function fetchIncome(): Promise<Income | null> {
  const { data } = await api.get<Any>('/setup/income')
  const i = data?.income ?? data
  return i ? { employerName: i.employerName ?? '', monthlyAmount: Number(i.monthlyAmount ?? 0), paydayDay: Number(i.paydayDay ?? 28) } : null
}
export const saveIncome = async (body: Income) => (await api.put('/setup/income', body)).data

export async function fetchCategories(): Promise<(Option & { slug: string })[]> {
  const { data } = await api.get<Any>('/categories')
  return list(data).map((c) => ({ id: c.id, label: c.name, slug: c.slug ?? '' }))
}
export async function fetchAccentColors(): Promise<string[]> {
  const { data } = await api.get<Any>('/wallets/accent-colors')
  const colors = list(data)
  // Map hex values to color names if needed
  const hexToName: Record<string, string> = {
    '#22a447': 'green', '#1fb33a': 'green', '#34c759': 'green',
    '#f5582a': 'orange', '#f97316': 'orange',
    '#8b3df5': 'purple', '#8b5cf6': 'purple',
    '#4ba3f2': 'blue', '#2fa3f7': 'blue', '#33a7f5': 'blue',
    '#e5484d': 'red', '#ef4444': 'red', '#ff383c': 'red',
    '#f5b82a': 'yellow', '#eab308': 'yellow', '#ff9538': 'yellow',
    '#14b8a6': 'teal',
    '#ec4899': 'pink',
  }
  return colors.map((c) => {
    if (typeof c === 'string') {
      const lower = c.toLowerCase()
      return hexToName[lower] ?? lower
    }
    return c.value ?? c.slug ?? c.id ?? c.name ?? c.color ?? c.hex ?? c.code ?? c.key ?? 'green'
  }).filter(Boolean) as string[]
}

export interface WalletBody { name: string; categoryId: string; accentColor: string; targetAmount: number | null }
export async function createWallet(body: WalletBody): Promise<string> {
  const { data } = await api.post<Any>('/wallets', body)
  return (data?.wallet ?? data).id
}
export const updateWallet = async (id: string, body: WalletBody) => (await api.patch(`/wallets/${id}`, body)).data
export async function fetchWalletOptions(): Promise<(Option & { balance: number })[]> {
  const { data } = await api.get<Any>('/wallets')
  return list(data).map((w) => ({ id: w.id, label: w.name, balance: w.balance ?? w.availableBalance ?? 0 }))
}

export async function fetchBanks(): Promise<{ code: string; name: string }[]> {
  const { data } = await api.get<Any>('/banks')
  return list(data).map((b) => ({ code: b.code, name: b.name }))
}
export async function resolveAccount(body: { bankCode: string; accountNumber: string }): Promise<string> {
  const { data } = await api.post<Any>('/beneficiaries/resolve', body)
  return data.accountName
}
export async function createBeneficiary(body: { bankCode: string; accountNumber: string; categoryId: string; narration?: string }) {
  const { data } = await api.post<Any>('/beneficiaries', body)
  return (data?.beneficiary ?? data).id as string
}
export async function fetchBeneficiaryOptions(): Promise<Option[]> {
  const { data } = await api.get<Any>('/beneficiaries', { params: { limit: 100 } })
  return list(data).map((b) => ({ id: b.id, label: `${b.accountName ?? b.name} (${b.bankName ?? b.bank?.name ?? 'Bank'})` }))
}

export interface RuleBody {
  name: string; priority: number; destinationType: 'wallet' | 'beneficiary'; walletId?: string; beneficiaryId?: string
  method: 'fixed' | 'percentage'; value: number; status: 'active'
}
export const createRule = async (body: RuleBody) => (await api.post('/split-rules', body)).data