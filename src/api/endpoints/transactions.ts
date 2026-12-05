import { api } from "@/api/client";
import { list, num, text } from "@/lib/pick";

// Swagger doesn't document response bodies: each reader tries a few likely field names.
// In dev the raw responses are logged ("[api] …") so you can tighten them.
function dev<T>(label: string, data: T): T {
  if (import.meta.env.DEV) console.debug(`[api] ${label}`, data);
  return data;
}

export type TxType = "all" | "wallet" | "beneficiary";
export type TxKind = "salary" | "wallet" | "beneficiary";

export interface TransactionItem {
  id: string;
  reference: string;
  name: string;
  category: string | null;
  date: string | null;
  status: string;
  signedAmount: number;
  kind: TxKind;
}

function kindOf(t: unknown, signed: number): TxKind {
  const raw = text(t, "destinationType", "destination.type", "type", "kind").toLowerCase();
  if (raw.includes("beneficiar")) return "beneficiary";
  if (raw.includes("wallet")) return "wallet";
  return signed > 0 ? "salary" : "wallet";
}

export function normalize(t: unknown): TransactionItem {
  const signedAmount = num(t, "signedAmount", "amount");
  return {
    id: text(t, "id", "reference"),
    reference: text(t, "reference", "ref", "id"),
    name: text(t, "destinationName", "destination.name", "destination", "counterparty", "description", "narration") || "Transaction",
    category: text(t, "category.name", "category", "categoryName") || null,
    date: text(t, "createdAt", "date", "completedAt") || null,
    status: text(t, "status"),
    signedAmount,
    kind: kindOf(t, signedAmount),
  };
}

export interface TransactionParams {
  page: number;
  limit: number;
  type: TxType;
  search: string;
}

export async function getTransactions(p: TransactionParams) {
  const r = dev(
    "transactions (page)",
    (await api.get<unknown>("/transactions", { params: { page: p.page, limit: p.limit, type: p.type, search: p.search || undefined } })).data
  );
  const items = list(r, "items", "data", "transactions", "results").map(normalize);
  const total = num(r, "total", "meta.total", "pagination.total", "totalItems") || items.length;
  const pages = num(r, "totalPages", "meta.totalPages", "pagination.totalPages") || Math.max(1, Math.ceil(total / p.limit));
  return { items, total, pages };
}

export interface TransactionDetail {
  id: string;
  reference: string;
  amount: number;
  status: string;
  kind: TxKind;
  recipient: string;
  timestamp: string | null;
  providerReference: string | null;
  category: string | null;
  narration: string | null;
  fee: number;
}

export async function getTransaction(id: string): Promise<TransactionDetail> {
  const r = dev("transactions/:id", (await api.get<unknown>(`/transactions/${id}`)).data);
  const signed = num(r, "signedAmount", "amount");
  return {
    id,
    reference: text(r, "reference", "ref") || id,
    amount: Math.abs(signed),
    status: text(r, "status"),
    kind: kindOf(r, signed),
    recipient: text(r, "destinationName", "destination.name", "destination", "recipient", "counterparty", "description") || "-",
    timestamp: text(r, "createdAt", "date", "completedAt") || null,
    providerReference: text(r, "providerReference", "provider.reference", "settlementReference") || null,
    category: text(r, "category.name", "category", "categoryName") || null,
    narration: text(r, "narration", "description") || null,
    fee: num(r, "fee", "fees"),
  };
}

export const exportTransactions = (p: { type: TxType; search: string }) =>
  api
    .get<Blob>("/transactions/export", { responseType: "blob", params: { type: p.type, search: p.search || undefined } })
    .then((r) => r.data);
