import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createBeneficiary, createRule, createWallet, fetchAccentColors, fetchBanks, fetchBeneficiaryOptions, fetchCategories,
  fetchIncome, fetchProgress, fetchWalletOptions, resolveAccount, saveIncome, updateWallet, type WalletBody,
} from '../api'

const SETUP = ['setup']

/** Drive the "Complete your account setup" card and decide whether to open the wizard. */
export const useSetupProgress = () => useQuery({ queryKey: [...SETUP, 'progress'], queryFn: fetchProgress })
export const useIncome = () => useQuery({ queryKey: [...SETUP, 'income'], queryFn: fetchIncome })
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: fetchCategories, staleTime: Infinity })
export const useAccentColors = () => useQuery({ queryKey: ['wallets', 'accent-colors'], queryFn: fetchAccentColors, staleTime: Infinity })
export const useBanks = () => useQuery({ queryKey: ['banks'], queryFn: fetchBanks, staleTime: 60 * 60 * 1000 })
export const useWalletOptions = () => useQuery({ queryKey: ['wallets', 'options'], queryFn: fetchWalletOptions })
export const useBeneficiaryOptions = () => useQuery({ queryKey: ['beneficiaries', 'options'], queryFn: fetchBeneficiaryOptions })

function useRefresh(...keys: string[]) {
  const qc = useQueryClient()
  return () => Promise.all([...keys, 'setup'].map((k) => qc.invalidateQueries({ queryKey: [k] })))
}

export function useSaveIncome() {
  const done = useRefresh('profile', 'dashboard')
  return useMutation({ mutationFn: saveIncome, onSuccess: done })
}
export function useSaveWallet() {
  const done = useRefresh('wallets', 'dashboard')
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: WalletBody }) => (id ? updateWallet(id, body).then(() => id) : createWallet(body)),
    onSuccess: done,
  })
}
export const useResolveAccount = () => useMutation({ mutationFn: resolveAccount })
export function useCreateBeneficiary() {
  const done = useRefresh('beneficiaries')
  return useMutation({ mutationFn: createBeneficiary, onSuccess: done })
}
export function useCreateRule() {
  const done = useRefresh('split-rules', 'wallets', 'dashboard', 'transactions')
  return useMutation({ mutationFn: createRule, onSuccess: done })
}