import { useQuery } from "@tanstack/react-query";
import {
  getAdminMe,
  getAdminOverview,
  getAdminUser,
  getAdminUserBeneficiaries,
  getAdminUsers,
  getAdminUserSplitRules,
  getAdminUserTransactions,
  getAdminUserWalletActivity,
  getAdminUserWallets,
  getAdminVerification,
} from "@/api/endpoints/admin";

export const useAdminMe = () => useQuery({ queryKey: ["admin", "me"], queryFn: getAdminMe });
export const useAdminOverview = () => useQuery({ queryKey: ["admin", "overview"], queryFn: getAdminOverview });
export const useAdminUsers = (p: Parameters<typeof getAdminUsers>[0]) =>
  useQuery({ queryKey: ["admin", "users", p], queryFn: () => getAdminUsers(p), placeholderData: (prev) => prev });
export const useAdminUser = (id: string) => useQuery({ queryKey: ["admin", "user", id], queryFn: () => getAdminUser(id), enabled: !!id });
export const useAdminVerification = (id: string) =>
  useQuery({ queryKey: ["admin", "user", id, "verification"], queryFn: () => getAdminVerification(id), enabled: !!id });
export const useAdminUserTransactions = (id: string, p: Parameters<typeof getAdminUserTransactions>[1]) =>
  useQuery({ queryKey: ["admin", "user", id, "tx", p], queryFn: () => getAdminUserTransactions(id, p), enabled: !!id, placeholderData: (prev) => prev });
export const useAdminUserSplitRules = (id: string, p: Parameters<typeof getAdminUserSplitRules>[1]) =>
  useQuery({ queryKey: ["admin", "user", id, "rules", p], queryFn: () => getAdminUserSplitRules(id, p), enabled: !!id, placeholderData: (prev) => prev });
export const useAdminUserWallets = (id: string) =>
  useQuery({ queryKey: ["admin", "user", id, "wallets"], queryFn: () => getAdminUserWallets(id), enabled: !!id });
export const useAdminUserWalletActivity = (id: string, p: Parameters<typeof getAdminUserWalletActivity>[1]) =>
  useQuery({ queryKey: ["admin", "user", id, "wallet-activity", p], queryFn: () => getAdminUserWalletActivity(id, p), enabled: !!id, placeholderData: (prev) => prev });
export const useAdminUserBeneficiaries = (id: string, p: Parameters<typeof getAdminUserBeneficiaries>[1]) =>
  useQuery({ queryKey: ["admin", "user", id, "beneficiaries", p], queryFn: () => getAdminUserBeneficiaries(id, p), enabled: !!id, placeholderData: (prev) => prev });