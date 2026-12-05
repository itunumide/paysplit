import { api } from '@/api/client'
import type {
  BeneficiaryOption, Paginated, RulePayload, RuleSummary, SplitRule, StatusFilter, WalletOption,
} from '@/features/split-rules/types'

/* The OpenAPI spec doesn't define response bodies, so these normalisers accept
   the common shapes ({items}, {data}, plain array, nested wallet/beneficiary).
   If your real responses differ, this is the only file to adjust. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any
const list = (d: Any): Any[] => (Array.isArray(d) ? d : d?.items ?? d?.data ?? d?.results ?? [])
const totalOf = (d: Any, fallback: number): number => d?.meta?.total ?? d?.total ?? fallback

export function toRule(r: Any): SplitRule {
  const dest = r.destination ?? {}
  return {
    id: r.id,
    name: r.name,
    priority: r.priority,
    method: r.method,
    value: Number(r.value),
    status: r.status ?? 'active',
    destinationType: r.destinationType ?? dest.type ?? (r.walletId || r.wallet ? 'wallet' : 'beneficiary'),
    destinationId: r.walletId ?? r.beneficiaryId ?? dest.id ?? r.wallet?.id ?? r.beneficiary?.id,
    destinationName:
      r.destinationName ?? dest.name ?? r.wallet?.name ?? r.beneficiary?.accountName ?? r.beneficiary?.name ?? '–',
    createdAt: r.createdAt,
    allocatedThisMonth: r.allocatedThisMonth ?? r.allocated ?? 0,
  }
}

export interface RuleListParams { page: number; limit: number; status: StatusFilter; search?: string }

export async function fetchRules(p: RuleListParams): Promise<Paginated<SplitRule>> {
  const { data } = await api.get('/split-rules', {
    params: { page: p.page, limit: p.limit, status: p.status, search: p.search || undefined },
  })
  const items = list(data).map(toRule)
  return { items, total: totalOf(data, items.length) }
}

export async function fetchRuleSummary(): Promise<RuleSummary> {
  const { data } = await api.get<Any>('/split-rules/summary')
  const base = data.monthlySalary ?? data.salaryBaseline ?? data.baseline ?? 0
  const allocated = data.totalAllocated ?? data.allocated ?? 0
  return { salaryBaseline: base, totalAllocated: allocated, remainder: data.remainder ?? Math.max(base - allocated, 0) }
}

export const createRule = async (body: RulePayload) => toRule((await api.post<Any>('/split-rules', body)).data?.rule ?? {})
export const updateRule = async (id: string, body: Partial<RulePayload>) => (await api.patch(`/split-rules/${id}`, body)).data
export const deleteRule = async (id: string) => { await api.delete(`/split-rules/${id}`) }

export async function fetchWallets(): Promise<WalletOption[]> {
  const { data } = await api.get('/wallets')
  return list(data).map((w: Any) => ({ id: w.id, name: w.name, balance: w.balance ?? w.availableBalance ?? 0 }))
}

export async function fetchBeneficiaries(): Promise<BeneficiaryOption[]> {
  const { data } = await api.get('/beneficiaries', { params: { limit: 100 } })
  return list(data).map((b: Any) => ({
    id: b.id, name: b.accountName ?? b.name, bankName: b.bankName ?? b.bank?.name ?? 'Bank', paused: b.status === 'paused',
  }))
}