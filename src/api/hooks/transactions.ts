import { useQuery } from "@tanstack/react-query";
import { getTransaction, getTransactions } from "@/api/endpoints/transactions";
import type { TransactionParams } from "@/api/endpoints/transactions";

export const useTransactions = (params: TransactionParams) =>
  useQuery({
    queryKey: ["transactions", "list", params],
    queryFn: () => getTransactions(params),
    placeholderData: (prev) => prev, // keep the old rows on screen while the next page loads
  });

export const useTransaction = (id: string | null) =>
  useQuery({
    queryKey: ["transactions", "detail", id],
    queryFn: () => getTransaction(id as string),
    enabled: !!id,
  });
