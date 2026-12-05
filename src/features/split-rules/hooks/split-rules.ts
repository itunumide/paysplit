import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createRule, deleteRule, fetchBeneficiaries, fetchRules, fetchRuleSummary, fetchWallets, updateRule,
  type RuleListParams,
} from '@/features/split-rules/api'
import type { RulePayload } from '@/features/split-rules/types'

const KEY = 'split-rules'

export const useRules = (p: RuleListParams) =>
  useQuery({ queryKey: [KEY, 'list', p], queryFn: () => fetchRules(p), placeholderData: keepPreviousData })

/** Every active rule: feeds the allocation bar. */
export const useActiveRules = () =>
  useQuery({ queryKey: [KEY, 'active'], queryFn: () => fetchRules({ page: 1, limit: 100, status: 'active' }) })

/** Every rule: used to flag destinations that already have one. */
export const useAllRules = (enabled: boolean) =>
  useQuery({ queryKey: [KEY, 'all'], queryFn: () => fetchRules({ page: 1, limit: 100, status: 'all' }), enabled })

export const useRuleSummary = () => useQuery({ queryKey: [KEY, 'summary'], queryFn: fetchRuleSummary })
export const useWallets = (enabled: boolean) => useQuery({ queryKey: ['wallets'], queryFn: fetchWallets, enabled })
export const useBeneficiaries = (enabled: boolean) =>
  useQuery({ queryKey: ['beneficiaries', 'options'], queryFn: fetchBeneficiaries, enabled })

function useInvalidate() {
  const qc = useQueryClient()
  return () => Promise.all([qc.invalidateQueries({ queryKey: [KEY] }), qc.invalidateQueries({ queryKey: ['transactions'] })])
}

export function useCreateRule() {
  const done = useInvalidate()
  return useMutation({ mutationFn: (b: RulePayload) => createRule(b), onSuccess: done })
}
export function useUpdateRule() {
  const done = useInvalidate()
  return useMutation({ mutationFn: (v: { id: string; body: Partial<RulePayload> }) => updateRule(v.id, v.body), onSuccess: done })
}
export function useDeleteRule() {
  const done = useInvalidate()
  return useMutation({ mutationFn: (id: string) => deleteRule(id), onSuccess: done })
}