import { useQuery } from "@tanstack/react-query";
import {
  getCashFlow,
  getDashboardSummary,
  getNotifications,
  getProfile,
  getRecentTransactions,
  getSalaryAccount,
  getSetupPercent,
  getWallets,
} from "@/api/endpoints/dashboard";
import type { ActivityType, CashFlowRange } from "@/api/endpoints/dashboard";

export const useSummary = () => useQuery({ queryKey: ["dashboard", "summary"], queryFn: getDashboardSummary });
export const useCashFlow = (range: CashFlowRange) =>
  useQuery({ queryKey: ["dashboard", "cash-flow", range], queryFn: () => getCashFlow(range) });
export const useRecentTransactions = (type: ActivityType, search: string) =>
  useQuery({
    queryKey: ["transactions", "recent", type, search],
    queryFn: () => getRecentTransactions({ type, search }),
    placeholderData: (prev) => prev,
  });
export const useWallets = () => useQuery({ queryKey: ["wallets"], queryFn: getWallets });
export const useSalaryAccount = () => useQuery({ queryKey: ["salary-account"], queryFn: getSalaryAccount });
export const useProfile = () => useQuery({ queryKey: ["profile"], queryFn: getProfile });
export const useSetupPercent = () => useQuery({ queryKey: ["setup", "progress"], queryFn: getSetupPercent });
export const useNotifications = () => useQuery({ queryKey: ["notifications", "latest"], queryFn: getNotifications });
