import { api } from "@/api/client";
import { normalize } from "@/api/endpoints/transactions";
import type { TransactionItem } from "@/api/endpoints/transactions";
import { list, num, pick, text } from "@/lib/pick";

function dev<T>(label: string, data: T): T {
  if (import.meta.env.DEV) console.debug(`[api] ${label}`, data);
  return data;
}

export interface Paged<T> {
  items: T[];
  total: number;
  pages: number;
}

function paged<T>(r: unknown, items: T[], limit: number): Paged<T> {
  const total = num(r, "total", "meta.total", "pagination.total", "totalItems") || items.length;
  const pages = num(r, "totalPages", "meta.totalPages", "pagination.totalPages") || Math.max(1, Math.ceil(total / limit));
  return { items, total, pages };
}

const q = (search: string) => search || undefined;

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export async function getCategories(): Promise<Category[]> {
  const r = dev("categories", (await api.get<unknown>("/categories")).data);
  return list(r, "items", "data", "categories")
    .map((c) => ({ id: text(c, "id"), name: text(c, "name"), slug: text(c, "slug") }))
    .filter((c) => c.id);
}

export const FALLBACK_ACCENTS = ["green", "orange", "purple", "blue", "red", "yellow", "teal", "pink"];

const HEX_TO_NAME: Record<string, string> = {
  '#22a447': 'green', '#1fb33a': 'green', '#34c759': 'green',
  '#f5582a': 'orange', '#f97316': 'orange',
  '#8b3df5': 'purple', '#8b5cf6': 'purple',
  '#4ba3f2': 'blue', '#2fa3f7': 'blue', '#33a7f5': 'blue',
  '#e5484d': 'red', '#ef4444': 'red', '#ff383c': 'red',
  '#f5b82a': 'yellow', '#eab308': 'yellow', '#ff9538': 'yellow',
  '#14b8a6': 'teal',
  '#ec4899': 'pink',
};

export async function getAccentColors(): Promise<string[]> {
  try {
    const r = (await api.get<unknown>("/wallets/accent-colors")).data;
    const colors = list(r, "items", "data", "colors")
      .map((c) => {
        if (typeof c === "string") {
          const lower = c.toLowerCase()
          return HEX_TO_NAME[lower] ?? lower
        }
        return text(c, "value", "name", "slug", "id")
      })
      .filter(Boolean);
    return colors.length ? colors : FALLBACK_ACCENTS;
  } catch {
    return FALLBACK_ACCENTS;
  }
}

export interface RuleSummary {
  id: string;
  method: "fixed" | "percentage";
  value: number;
  updatedAt: string;
}

function readRule(r: unknown): RuleSummary | null {
  const x = pick(r, "rule", "linkedRule", "splitRule");
  if (!x || typeof x !== "object") return null;
  return {
    id: text(x, "id"),
    method: text(x, "method") === "fixed" ? "fixed" : "percentage",
    value: num(x, "value"),
    updatedAt: text(x, "updatedAt", "modifiedAt", "createdAt"),
  };
}

export interface WalletFull {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  accentColor: string;
  balance: number;
  target: number | null;
  percent: number;
  createdAt: string;
}

export function readWallet(w: unknown): WalletFull {
  const balance = num(w, "balance", "availableBalance", "balance.available");
  const t = num(w, "targetAmount", "target", "goal.target");
  const target = t > 0 ? t : null;
  return {
    id: text(w, "id"),
    name: text(w, "name"),
    categoryId: text(w, "categoryId", "category.id"),
    categoryName: text(w, "category.name", "category", "categoryName"),
    categorySlug: text(w, "category.slug", "categorySlug"),
    accentColor: text(w, "accentColor", "color") || "blue",
    balance,
    target,
    percent: target ? Math.min(100, Math.round((balance / target) * 100)) : 0,
    createdAt: text(w, "createdAt", "created"),
  };
}

export async function getWalletsFull(): Promise<WalletFull[]> {
  const r = dev("wallets (full)", (await api.get<unknown>("/wallets")).data);
  return (Array.isArray(r) ? r : list(r, "items", "data", "wallets")).map(readWallet);
}

export interface WalletDetail extends WalletFull {
  totalAllocated: number;
  totalMovedBack: number;
  rule: RuleSummary | null;
}

export async function getWallet(id: string): Promise<WalletDetail> {
  const r = dev("wallets/:id", (await api.get<unknown>(`/wallets/${id}`)).data);
  const base = readWallet(pick(r, "wallet") ?? r);
  return {
    ...base,
    id: base.id || id,
    balance: base.balance || num(r, "availableBalance", "available"),
    totalAllocated: num(r, "totalAllocated", "summary.totalAllocated"),
    totalMovedBack: num(r, "totalMovedBack", "totalMoved", "summary.totalMovedBack"),
    rule: readRule(r),
  };
}

export interface WalletPayload {
  name: string;
  categoryId: string;
  accentColor: string;
  targetAmount: number | null;
}
export const createWallet = (b: WalletPayload) => api.post<unknown>("/wallets", b).then((r) => r.data);
export const updateWallet = (id: string, b: WalletPayload) => api.patch<unknown>(`/wallets/${id}`, b).then((r) => r.data);
export const moveWalletFunds = (id: string, amountKobo: number) =>
  api.post<unknown>(`/wallets/${id}/move`, { amount: amountKobo }).then((r) => r.data);

export async function getWalletActivity(p: { page: number; limit: number; direction: "all" | "in" | "out"; search: string }) {
  const r = dev(
    "wallets/activity",
    (await api.get<unknown>("/wallets/activity", { params: { page: p.page, limit: p.limit, direction: p.direction, search: q(p.search) } })).data
  );
  return paged<TransactionItem>(r, list(r, "items", "data", "transactions", "results").map(normalize), p.limit);
}

export async function getWalletTransactions(
  id: string,
  p: { page: number; limit: number; filter: "all" | "allocated" | "moved"; search: string }
) {
  const r = dev(
    "wallets/:id/transactions",
    (await api.get<unknown>(`/wallets/${id}/transactions`, { params: { page: p.page, limit: p.limit, filter: p.filter, search: q(p.search) } })).data
  );
  return paged<TransactionItem>(r, list(r, "items", "data", "transactions", "results").map(normalize), p.limit);
}

export interface Bank {
  code: string;
  name: string;
}

export async function getBanks(): Promise<Bank[]> {
  const r = dev("banks", (await api.get<unknown>("/banks")).data);
  return list(r, "items", "data", "banks")
    .map((b) => ({ code: text(b, "code"), name: text(b, "name") }))
    .filter((b) => b.code);
}

export async function resolveAccount(p: { bankCode: string; accountNumber: string }) {
  const r = (await api.post<unknown>("/beneficiaries/resolve", p)).data;
  return { accountName: text(r, "accountName", "name"), bankName: text(r, "bankName") };
}

export interface BeneficiaryItem {
  id: string;
  name: string;
  bankName: string;
  accountMasked: string;
  category: string;
  categoryId: string;
  nextSplit: string;
  status: "active" | "paused";
  narration: string;
}

const mask = (n: string) => (n.length >= 4 ? `*****${n.slice(-4)}` : n);

export function readBeneficiary(b: unknown): BeneficiaryItem {
  const full = text(b, "accountNumber");
  return {
    id: text(b, "id"),
    name: text(b, "accountName", "name", "recipientName"),
    bankName: text(b, "bankName", "bank.name"),
    accountMasked: text(b, "accountNumberMasked", "maskedAccountNumber") || mask(full),
    category: text(b, "category.name", "category", "categoryName"),
    categoryId: text(b, "categoryId", "category.id"),
    nextSplit: text(b, "nextSplitDate", "nextSplit", "rule.nextRunAt"),
    status: text(b, "status") === "paused" ? "paused" : "active",
    narration: text(b, "narration"),
  };
}

export async function getBeneficiaries(p: { page: number; limit: number; status: "all" | "active" | "paused"; search: string }) {
  const r = dev(
    "beneficiaries",
    (await api.get<unknown>("/beneficiaries", { params: { page: p.page, limit: p.limit, status: p.status, search: q(p.search) } })).data
  );
  return paged<BeneficiaryItem>(r, list(r, "items", "data", "beneficiaries").map(readBeneficiary), p.limit);
}

export interface BeneficiaryDetail extends BeneficiaryItem {
  accountNumber: string;
  accountName: string;
  totalAllocated: number;
  rule: RuleSummary | null;
}

export async function getBeneficiary(id: string): Promise<BeneficiaryDetail> {
  const r = dev("beneficiaries/:id", (await api.get<unknown>(`/beneficiaries/${id}`)).data);
  const base = readBeneficiary(pick(r, "beneficiary") ?? r);
  return {
    ...base,
    id: base.id || id,
    accountNumber: text(r, "accountNumber", "fullAccountNumber"),
    accountName: text(r, "accountName", "name") || base.name,
    totalAllocated: num(r, "totalAllocated", "summary.totalAllocated"),
    rule: readRule(r),
  };
}

export interface BeneficiaryCreate {
  bankCode: string;
  accountNumber: string;
  categoryId: string;
  narration?: string;
}
export const createBeneficiary = (b: BeneficiaryCreate) => api.post<unknown>("/beneficiaries", b).then((r) => r.data);
export const updateBeneficiary = (
  id: string,
  b: { categoryId?: string; narration?: string | null; status?: "active" | "paused" }
) => api.patch<unknown>(`/beneficiaries/${id}`, b).then((r) => r.data);
export const deleteBeneficiary = (id: string) => api.delete<unknown>(`/beneficiaries/${id}`).then((r) => r.data);

export async function getBeneficiaryTransactions(id: string, p: { page: number; limit: number }) {
  const r = dev(
    "beneficiaries/:id/transactions",
    (await api.get<unknown>(`/beneficiaries/${id}/transactions`, { params: { page: p.page, limit: p.limit } })).data
  );
  return paged<TransactionItem>(r, list(r, "items", "data", "transactions", "results").map(normalize), p.limit);
}