import { api } from "@/api/client";
import { fetchDashboard, list, num, text } from "./dashboard";
import type { SplitRule, RulePayload, RuleMethod } from "@/features/split-rules/types";

function asDestinationType(v: string): "wallet" | "beneficiary" {
  return v === "beneficiary" ? "beneficiary" : "wallet";
}

function asMethod(v: string): RuleMethod {
  return v === "percentage" ? "percentage" : "fixed";
}

function asStatus(v: string): "active" | "paused" {
  return v === "paused" ? "paused" : "active";
}

function mapRule(it: unknown): SplitRule {
  return {
    id: text(it, "id"),
    name: text(it, "name"),
    priority: num(it, "priority"),
    destinationType: asDestinationType(text(it, "destinationType")),
    destinationId: text(it, "destinationId", "walletId", "beneficiaryId"),
    method: asMethod(text(it, "method")),
    value: num(it, "value"),
    status: asStatus(text(it, "status")),
    createdAt: text(it, "createdAt"),
    allocatedThisMonth: num(it, "allocatedThisMonth", "allocated"),
    destinationName: text(it, "destinationName", "destination", "wallet.name", "beneficiary.name", "beneficiary.accountName"),
  };
}

export async function getSplitRules(params: { page: number; limit: number; status?: string; search?: string }): Promise<{ items: SplitRule[]; total: number }> {
  const query: Record<string, string | number> = { page: params.page, limit: params.limit };
  if (params.status && params.status !== "all") query.status = params.status;
  if (params.search) query.search = params.search;
  const r = await fetchDashboard<unknown>("split-rules", "/split-rules", { params: query });
  const items = list(r, "items", "data", "rules").map(mapRule);
  const total = num(r, "total", "meta.total", "pagination.total") || items.length;
  return { items, total };
}

export async function getAllSplitRules(): Promise<SplitRule[]> {
  const r = await fetchDashboard<unknown>("split-rules/all", "/split-rules", { params: { limit: 1000 } });
  return list(r, "items", "data", "rules").map(mapRule);
}

export async function createSplitRule(body: RulePayload): Promise<SplitRule> {
  const r = await api.post("/split-rules", body);
  return mapRule(r.data);
}

export async function updateSplitRule(id: string, body: RulePayload): Promise<SplitRule> {
  const r = await api.patch(`/split-rules/${id}`, body);
  return mapRule(r.data);
}

export async function deleteSplitRule(id: string): Promise<void> {
  await api.delete(`/split-rules/${id}`);
}

export async function getBeneficiaries(): Promise<Array<{ id: string; name: string; bankName: string; paused: boolean }>> {
  const r = await fetchDashboard<unknown>("beneficiaries", "/beneficiaries");
  return list(r, "items", "data", "beneficiaries").map((b) => ({
    id: text(b, "id"),
    name: text(b, "name"),
    bankName: text(b, "bankName", "bank"),
    paused: text(b, "paused", "status") === "paused",
  }));
}