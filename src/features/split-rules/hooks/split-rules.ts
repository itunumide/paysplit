import { useQuery, useMutation } from "@tanstack/react-query";
import { getSplitRules, getAllSplitRules, getBeneficiaries, createSplitRule, updateSplitRule, deleteSplitRule } from "@/api/endpoints/split-rules";
import { useWallets } from "@/api/hooks/dashboard";
import type { RulePayload } from "@/features/split-rules/types";

export function useRules(params: { page: number; limit: number; status?: string; search?: string }) {
  return useQuery({
    queryKey: ["split-rules", params],
    queryFn: () => getSplitRules(params),
    placeholderData: (prev) => prev,
  });
}

export function useAllRules(enabled = true) {
  return useQuery({
    queryKey: ["split-rules", "all"],
    queryFn: getAllSplitRules,
    enabled,
  });
}

export function useBeneficiaries(enabled = true) {
  return useQuery({
    queryKey: ["beneficiaries"],
    queryFn: getBeneficiaries,
    enabled,
  });
}

export function useCreateRule() {
  return useMutation({
    mutationFn: createSplitRule,
  });
}

export function useUpdateRule() {
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: RulePayload }) => updateSplitRule(id, body),
  });
}

export function useDeleteRule() {
  return useMutation({
    mutationFn: deleteSplitRule,
  });
}

export { useWallets };