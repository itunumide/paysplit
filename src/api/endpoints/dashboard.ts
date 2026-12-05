import { api } from "@/api/client";
import type { AxiosRequestConfig } from "axios";

/** Safe readers for API responses whose shape Swagger doesn't document. Each tries several likely paths. */
export function pick(raw: unknown, ...paths: string[]): unknown {
  for (const path of paths) {
    let cur: unknown = raw;
    for (const key of path.split(".")) {
      if (cur && typeof cur === "object") cur = (cur as Record<string, unknown>)[key];
      else {
        cur = undefined;
        break;
      }
    }
    if (cur !== undefined && cur !== null) return cur;
  }
  return undefined;
}

export function num(raw: unknown, ...paths: string[]): number {
  const v = pick(raw, ...paths);
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : 0;
}

export function text(raw: unknown, ...paths: string[]): string {
  const v = pick(raw, ...paths);
  return typeof v === "string" || typeof v === "number" ? String(v) : "";
}

export function list(raw: unknown, ...paths: string[]): unknown[] {
  if (Array.isArray(raw)) return raw;
  const v = pick(raw, ...paths);
  return Array.isArray(v) ? v : [];
}

/** Fetch a dashboard endpoint and log the raw response in dev so the shape can be tightened against Swagger. */
export async function fetchDashboard<T = unknown>(label: string, url: string, init?: AxiosRequestConfig): Promise<T> {
  const res = await api.get<T>(url, init);
  if (import.meta.env.DEV) console.debug(`[api] ${label}`, res.data);
  return res.data;
}

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatBucket(label: string): string {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(label);
  if (!m) return label;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3] ?? 1));
  return m[3]
    ? date.toLocaleDateString("en-US", { month: "short", day: "2-digit" })
    : `${date.toLocaleDateString("en-US", { month: "short" })} ${String(m[1]).slice(2)}`;
}

/* ---------- summary ---------- */

export interface DashboardSummary {
  balance: number;
  splitAmount: number;
  splitRules: number;
  percentOfSalary: number;
  walletsTotal: number;
  activeWallets: number;
  targetWallets: number;
  nextSplitDate: string;
  fundStatus: string;
  remaining: number;
  partitionWallets: number;
  partitionBeneficiaries: number;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const r = await fetchDashboard("dashboard/summary", "/dashboard/summary");
  return {
    balance: num(r, "balance", "salaryAccount.balance", "salaryAccountBalance", "balance.amount"),
    splitAmount: num(r, "splitAllocation.amount", "splitAllocation.total", "splitAllocation.allocated", "allocation.total"),
    splitRules: num(r, "splitAllocation.rulesCount", "splitAllocation.rules", "splitAllocation.running", "activeRules"),
    percentOfSalary: num(r, "splitAllocation.percentOfSalary", "splitAllocation.percent", "splitAllocation.rate"),
    walletsTotal: num(r, "wallets.total", "walletsTotal.amount", "walletsTotal", "totalInWallets"),
    activeWallets: num(r, "wallets.active", "wallets.activeCount", "wallets.count", "walletsTotal.active"),
    targetWallets: num(r, "wallets.withTarget", "wallets.targetCount", "wallets.targets"),
    nextSplitDate: text(r, "nextSplitRun.date", "nextSplit.date", "nextSplitRun.expectedDate", "nextSplit.expectedAt", "nextSplitRun"),
    fundStatus: text(r, "nextSplitRun.fundStatus", "nextSplit.fundStatus", "nextSplitRun.status"),
    remaining: num(r, "partition.remaining", "partition.salaryRemaining", "remainder"),
    partitionWallets: num(r, "partition.wallets", "partition.walletsTotal"),
    partitionBeneficiaries: num(r, "partition.beneficiaries", "partition.beneficiariesTotal"),
  };
}

/* ---------- cash flow ---------- */

export type CashFlowRange = "9m" | "30d" | "7d";
export interface CashFlowPoint {
  label: string;
  wallets: number;
  beneficiaries: number;
}
export interface CashFlow {
  points: CashFlowPoint[];
  total: number;
  changePercent: number | null;
}

export async function getCashFlow(range: CashFlowRange): Promise<CashFlow> {
  const params: Record<string, string> = {};
  if (range !== "9m") {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - (range === "30d" ? 29 : 6));
    params.from = ymd(from);
    params.to = ymd(to);
  }
  const r = await fetchDashboard<unknown>("dashboard/cash-flow", "/dashboard/cash-flow", { params });
  const points = list(r, "points", "data", "buckets", "items", "series").map((p) => ({
    label: formatBucket(text(p, "label", "month", "date", "period", "bucket")),
    wallets: Math.abs(num(p, "wallets", "walletsAmount", "toWallets", "walletTotal")),
    beneficiaries: Math.abs(num(p, "beneficiaries", "beneficiariesAmount", "toBeneficiaries", "beneficiaryTotal")),
  }));
  const change = num(r, "changePercent", "trend.percent", "change");
  return {
    points,
    total: num(r, "total", "salaryTotal", "totalSalary", "totalAllocated"),
    changePercent: change === 0 ? null : change,
  };
}

/* ---------- transactions ---------- */

export interface ActivityItem {
  id: string;
  name: string;
  category: string;
  date: string;
  status: string;
  amount: number;
}
export type ActivityType = "all" | "wallet" | "beneficiary";

export async function getRecentTransactions(p: { type: ActivityType; search: string }) {
  const r = await fetchDashboard<unknown>(
    "transactions",
    "/transactions",
    { params: { limit: 5, type: p.type, search: p.search || undefined } },
  );
  const items: ActivityItem[] = list(r, "items", "data", "transactions", "results").map((t) => ({
    id: text(t, "id", "reference"),
    name: text(t, "destinationName", "destination.name", "destination", "ruleName", "description", "narration") || "Transaction",
    category: text(t, "category.name", "category", "categoryName"),
    date: text(t, "createdAt", "date", "completedAt"),
    status: text(t, "status"),
    amount: num(t, "signedAmount", "amount"),
  }));
  return { items, total: num(r, "total", "meta.total", "pagination.total", "totalItems") || items.length };
}

export const exportStatement = () =>
  api.get<Blob>("/transactions/export", { responseType: "blob" }).then((r) => r.data);

/* ---------- wallets ---------- */

export interface WalletItem {
  id: string;
  name: string;
  category: string;
  balance: number;
  accentColor: string;
}

export async function getWallets(): Promise<WalletItem[]> {
  const r = await fetchDashboard<unknown>("wallets", "/wallets");
  return list(r, "items", "data", "wallets").map((w) => ({
    id: text(w, "id"),
    name: text(w, "name"),
    category: text(w, "category.name", "category", "categoryName"),
    balance: num(w, "balance", "availableBalance", "balance.available"),
    accentColor: text(w, "accentColor", "color"),
  }));
}

/* ---------- salary account, profile, setup, notifications ---------- */

export interface SalaryAccount {
  status: string;
  accountNumber: string;
  accountName: string;
  bankName: string;
}

export async function getSalaryAccount(): Promise<SalaryAccount> {
  const r = await fetchDashboard<unknown>("salary-account", "/salary-account");
  return {
    status: text(r, "status"),
    accountNumber: text(r, "accountNumber", "accounts.0.accountNumber", "fundingAccounts.0.accountNumber", "funding.0.accountNumber"),
    accountName: text(r, "accountName", "accounts.0.accountName", "fundingAccounts.0.accountName"),
    bankName: text(r, "bankName", "accounts.0.bankName", "fundingAccounts.0.bankName"),
  };
}

export interface ProfileInfo {
  firstName: string;
  lastName: string;
  tier: string;
  imageUrl: string;
}

export async function getProfile(): Promise<ProfileInfo> {
  const r = await fetchDashboard<unknown>("users/me/profile", "/users/me/profile");
  return {
    firstName: text(r, "user.firstName", "firstName"),
    lastName: text(r, "user.lastName", "lastName"),
    tier: text(r, "tier.name", "tier", "tierName", "user.tier") || "Tier 1",
    imageUrl: text(r, "user.profileImageUrl", "profileImageUrl"),
  };
}

export async function getSetupPercent(): Promise<number> {
  const r = await fetchDashboard<unknown>("setup/progress", "/setup/progress");
  return num(r, "progress.percent", "percent");
}

export async function getNotifications(): Promise<{ id: string; message: string }[]> {
  const r = await fetchDashboard<unknown>("notifications", "/notifications", { params: { limit: 3 } });
  return list(r, "items", "data", "notifications")
    .map((n) => ({ id: text(n, "id"), message: text(n, "message", "body", "description", "title") }))
    .filter((n) => n.message);
}
