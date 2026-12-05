import { api } from "@/api/client";
import { readBeneficiary, readWallet } from "@/api/endpoints/destinations";
import type { BeneficiaryItem, WalletFull } from "@/api/endpoints/destinations";
import { normalize } from "@/api/endpoints/transactions";
import type { TransactionItem, TxType } from "@/api/endpoints/transactions";
import { list, num, pick, text } from "@/lib/pick";

// Swagger doesn't document response bodies: each reader tries a few likely field names.
// In dev the raw responses are logged ("[api] admin/…") so you can tighten them.
function dev<T>(label: string, data: T): T {
  if (import.meta.env.DEV) console.debug(`[api] ${label}`, data);
  return data;
}

interface Paged<T> {
  items: T[];
  total: number;
  pages: number;
}

function paged<T>(r: unknown, items: T[], limit: number): Paged<T> {
  const total = num(r, "total", "meta.total", "pagination.total", "totalItems") || items.length;
  const pages = num(r, "totalPages", "meta.totalPages", "pagination.totalPages") || Math.max(1, Math.ceil(total / limit));
  return { items, total, pages };
}

const q = (s: string) => s || undefined;
const isVerified = (x: unknown) => {
  const s = text(x, "kyc.status", "kycStatus", "verificationStatus", "verification").toLowerCase();
  return s === "approved" || s === "verified" || pick(x, "verified", "kyc.verified") === true;
};
const fullName = (x: unknown) =>
  text(x, "fullName", "name") || [text(x, "firstName", "user.firstName"), text(x, "lastName", "user.lastName")].filter(Boolean).join(" ") || "Unnamed user";
const last4 = (n: string) => (n.length >= 4 ? `******${n.slice(-4)}` : n);

/* ---------- admin profile & overview ---------- */

export async function getAdminMe() {
  const r = dev("admin/me", (await api.get<unknown>("/admin/me")).data);
  return { firstName: text(r, "firstName", "user.firstName"), lastName: text(r, "lastName", "user.lastName"), imageUrl: text(r, "profileImageUrl", "imageUrl") };
}

export async function getAdminOverview() {
  const r = dev("admin/overview", (await api.get<unknown>("/admin/overview")).data);
  const verified = num(r, "verifiedUsers", "users.verified", "verified");
  const unverified = num(r, "unverifiedUsers", "users.unverified", "unverified");
  const total = num(r, "totalUsers", "users.total", "total") || verified + unverified;
  return { total, verified, unverified: unverified || Math.max(0, total - verified), salaryPaid: num(r, "salaryPaid", "totalSalaryPaid") };
}

/* ---------- users list ---------- */

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  country: string;
  joinedAt: string;
  verified: boolean;
  kycNote: string;
  bankName: string;
  accountMasked: string;
  currency: string;
  salaryPaid: number;
  payday: number;
  salaryAmount: number;
  payIn: { eligible: boolean; paid: boolean; reason: string };
}

function readUserRow(x: unknown): AdminUserRow {
  const p = pick(x, "payIn");
  return {
    id: text(x, "id"),
    name: fullName(x),
    email: text(x, "email", "user.email"),
    country: text(x, "country", "kyc.country", "profile.country"),
    joinedAt: text(x, "createdAt", "joinedAt"),
    verified: isVerified(x),
    kycNote: text(x, "kyc.summary", "kyc.method", "kycMethod", "kycSummary"),
    bankName: text(x, "salaryAccount.bankName", "bankName"),
    accountMasked: last4(text(x, "salaryAccount.accountNumber", "accountNumber")),
    currency: text(x, "salaryAccount.currency") || "NGN",
    salaryPaid: num(x, "salaryPaid", "totalSalaryPaid", "totalAmountPaid"),
    payday: num(x, "payday", "paydayDay", "income.paydayDay"),
    salaryAmount: num(x, "salaryAmount", "monthlySalary", "income.monthlyAmount"),
    payIn: {
      eligible: typeof p === "boolean" ? p : pick(p, "eligible", "allowed") === true,
      paid: pick(p, "paidThisMonth", "paid") === true || pick(x, "paidThisMonth") === true,
      reason: text(p, "reason", "message"),
    },
  };
}

export async function getAdminUsers(p: { page: number; limit: number; search: string; verification: "all" | "verified" | "unverified" }) {
  const r = dev(
    "admin/users",
    (await api.get<unknown>("/admin/users", { params: { page: p.page, limit: p.limit, search: q(p.search), verification: p.verification } })).data
  );
  return paged<AdminUserRow>(r, list(r, "items", "data", "users", "results").map(readUserRow), p.limit);
}

/**
 * ASSUMPTION: the API spec has no admin pay-in endpoint (only /salary-account/simulate-credit, which acts on the
 * signed-in user's own account). This path is a guess: confirm it with the backend team.
 */
export const adminPayIn = (userId: string, amountKobo: number) =>
  api.post<unknown>(`/admin/users/${userId}/pay-in`, { amount: amountKobo }).then((r) => r.data);

/* ---------- one user ---------- */

export interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  country: string;
  joinedAt: string;
  verified: boolean;
  imageUrl: string;
  activeWallets: number;
  cumulativeBalance: number;
  beneficiaries: number;
  beneficiaryCategories: number;
  activeRules: number;
  payday: number;
}

export async function getAdminUser(id: string): Promise<AdminUserDetail> {
  const r = dev("admin/users/:id", (await api.get<unknown>(`/admin/users/${id}`)).data);
  return {
    id,
    name: fullName(pick(r, "user") ?? r),
    email: text(r, "email", "user.email"),
    country: text(r, "country", "user.country", "kyc.country"),
    joinedAt: text(r, "createdAt", "joinedAt", "user.createdAt"),
    verified: isVerified(r),
    imageUrl: text(r, "profileImageUrl", "user.profileImageUrl", "imageUrl"),
    activeWallets: num(r, "stats.activeWallets", "activeWallets", "wallets.active"),
    cumulativeBalance: num(r, "stats.cumulativeBalance", "cumulativeBalance", "wallets.balance"),
    beneficiaries: num(r, "stats.savedBeneficiaries", "savedBeneficiaries", "beneficiaries.count", "beneficiaries"),
    beneficiaryCategories: num(r, "stats.beneficiaryCategories", "beneficiaryCategories", "beneficiaries.categories"),
    activeRules: num(r, "stats.activeSplitRules", "activeRules", "rules.active"),
    payday: num(r, "stats.payday", "payday", "paydayDay", "income.paydayDay"),
  };
}

export interface AdminVerification {
  accountNumber: string;
  accountName: string;
  bankName: string;
  salaryAmount: number;
  phone: string;
  governmentId: string;
  checklist: { label: string; status: string; submittedAt: string; by: string }[];
}

export async function getAdminVerification(id: string): Promise<AdminVerification> {
  const r = dev("admin/users/:id/verification", (await api.get<unknown>(`/admin/users/${id}/verification`)).data);
  return {
    accountNumber: text(r, "salaryAccount.accountNumber", "account.accountNumber", "accountNumber"),
    accountName: text(r, "salaryAccount.accountName", "account.accountName", "accountName"),
    bankName: text(r, "salaryAccount.bankName", "account.bankName", "bankName"),
    salaryAmount: num(r, "salaryAmount", "income.monthlyAmount", "monthlySalary"),
    phone: text(r, "phoneNumber", "phone", "profile.phoneNumber"),
    governmentId: text(r, "maskedId", "idMasked", "governmentId", "identity.masked"),
    checklist: list(r, "checklist", "kyc.checklist", "steps", "items").map((c) => ({
      label: text(c, "label", "name", "title", "step"),
      status: text(c, "status"),
      submittedAt: text(c, "submittedAt", "createdAt"),
      by: text(c, "by", "reviewedBy", "verifiedBy"),
    })),
  };
}

export async function getAdminUserTransactions(id: string, p: { page: number; limit: number; type: TxType; search: string }) {
  const r = dev(
    "admin/users/:id/transactions",
    (await api.get<unknown>(`/admin/users/${id}/transactions`, { params: { page: p.page, limit: p.limit, type: p.type, search: q(p.search) } })).data
  );
  return paged<TransactionItem>(r, list(r, "items", "data", "transactions", "results").map(normalize), p.limit);
}

export interface AdminRuleItem {
  id: string;
  name: string;
  destination: string;
  method: "fixed" | "percentage";
  value: number;
  createdAt: string;
  allocatedThisMonth: number;
}

export async function getAdminUserSplitRules(id: string, p: { page: number; limit: number; status: "all" | "active" | "paused"; search: string }) {
  const r = dev(
    "admin/users/:id/split-rules",
    (await api.get<unknown>(`/admin/users/${id}/split-rules`, { params: { page: p.page, limit: p.limit, status: p.status, search: q(p.search) } })).data
  );
  const items = list(r, "items", "data", "rules", "results").map((x): AdminRuleItem => {
    const type = text(x, "destinationType", "destination.type");
    const name = text(x, "destinationName", "destination.name", "destination");
    const suffix = type === "wallet" ? "wallet" : text(x, "destination.bankName", "bankName");
    return {
      id: text(x, "id"),
      name: text(x, "name", "ruleName"),
      destination: suffix ? `${name} (${suffix})` : name,
      method: text(x, "method") === "fixed" ? "fixed" : "percentage",
      value: num(x, "value"),
      createdAt: text(x, "createdAt"),
      allocatedThisMonth: num(x, "allocatedThisMonth", "allocated.thisMonth", "allocated"),
    };
  });
  return paged<AdminRuleItem>(r, items, p.limit);
}

export async function getAdminUserWallets(id: string): Promise<WalletFull[]> {
  const r = dev("admin/users/:id/wallets", (await api.get<unknown>(`/admin/users/${id}/wallets`)).data);
  return list(r, "items", "data", "wallets").map(readWallet);
}

export async function getAdminUserWalletActivity(id: string, p: { page: number; limit: number; direction: "all" | "in" | "out"; search: string }) {
  const r = dev(
    "admin/users/:id/wallets/activity",
    (await api.get<unknown>(`/admin/users/${id}/wallets/activity`, { params: { page: p.page, limit: p.limit, direction: p.direction, search: q(p.search) } })).data
  );
  return paged<TransactionItem>(r, list(r, "items", "data", "transactions", "results").map(normalize), p.limit);
}

export async function getAdminUserBeneficiaries(id: string, p: { page: number; limit: number; status: "all" | "active" | "paused"; search: string }) {
  const r = dev(
    "admin/users/:id/beneficiaries",
    (await api.get<unknown>(`/admin/users/${id}/beneficiaries`, { params: { page: p.page, limit: p.limit, status: p.status, search: q(p.search) } })).data
  );
  return paged<BeneficiaryItem>(r, list(r, "items", "data", "beneficiaries").map(readBeneficiary), p.limit);
}