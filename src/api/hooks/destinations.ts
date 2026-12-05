import { useQuery } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import {
  getAccentColors,
  getBanks,
  getBeneficiaries,
  getBeneficiary,
  getBeneficiaryTransactions,
  getCategories,
  getWallet,
  getWalletActivity,
  getWalletsFull,
  getWalletTransactions,
  resolveAccount,
} from "@/api/endpoints/destinations";

export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: getCategories, staleTime: Infinity });
export const useAccentColors = () => useQuery({ queryKey: ["accent-colors"], queryFn: getAccentColors, staleTime: Infinity });
export const useBanks = () => useQuery({ queryKey: ["banks"], queryFn: getBanks, staleTime: 60 * 60 * 1000 });

export const useWalletsFull = () => useQuery({ queryKey: ["wallets", "full"], queryFn: getWalletsFull });
export const useWallet = (id: string) => useQuery({ queryKey: ["wallets", "detail", id], queryFn: () => getWallet(id), enabled: !!id });
export const useWalletActivity = (p: Parameters<typeof getWalletActivity>[0]) =>
  useQuery({ queryKey: ["wallets", "activity", p], queryFn: () => getWalletActivity(p), placeholderData: (prev) => prev });
export const useWalletTransactions = (id: string, p: Parameters<typeof getWalletTransactions>[1]) =>
  useQuery({ queryKey: ["wallets", "tx", id, p], queryFn: () => getWalletTransactions(id, p), enabled: !!id, placeholderData: (prev) => prev });

export const useBeneficiaries = (p: Parameters<typeof getBeneficiaries>[0]) =>
  useQuery({ queryKey: ["beneficiaries", "list", p], queryFn: () => getBeneficiaries(p), placeholderData: (prev) => prev });
export const useBeneficiary = (id: string) =>
  useQuery({ queryKey: ["beneficiaries", "detail", id], queryFn: () => getBeneficiary(id), enabled: !!id });
export const useBeneficiaryTransactions = (id: string, p: Parameters<typeof getBeneficiaryTransactions>[1]) =>
  useQuery({ queryKey: ["beneficiaries", "tx", id, p], queryFn: () => getBeneficiaryTransactions(id, p), enabled: !!id, placeholderData: (prev) => prev });

export const useResolveAccount = (bankCode: string, accountNumber: string) =>
  useQuery({
    queryKey: ["resolve", bankCode, accountNumber],
    queryFn: () => resolveAccount({ bankCode, accountNumber }),
    enabled: !!bankCode && /^\d{10}$/.test(accountNumber),
    retry: false,
    staleTime: 30 * 60 * 1000,
  });

export function invalidateDestinations(qc: QueryClient) {
  for (const key of ["wallets", "beneficiaries", "dashboard", "transactions", "salary-account"]) {
    void qc.invalidateQueries({ queryKey: [key] });
  }
}