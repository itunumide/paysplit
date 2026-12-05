import { Check, Eye, Edit2, Trash2 } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { SplitRule } from "../types";

interface RulesTableProps {
  rules: SplitRule[];
  loading: boolean;
  filtered: boolean;
  onView: (rule: SplitRule) => void;
  onEdit: (rule: SplitRule) => void;
  onToggle: (rule: SplitRule) => void;
  onDelete: (rule: SplitRule) => void;
}

export function RulesTable({ rules, loading, filtered, onView, onEdit, onToggle, onDelete }: RulesTableProps) {
  if (loading) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading rules">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
            <div className="h-4 w-48 bg-slate-200 rounded" />
            <div className="flex-1 h-4 bg-slate-200 rounded" />
            <div className="h-4 w-32 bg-slate-200 rounded" />
            <div className="h-4 w-24 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (rules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
        <p className="text-sm font-medium">No rules found</p>
        <p className="mt-1 text-xs">
          {filtered ? "Try adjusting your filters or search." : "Create your first split rule to get started."}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" role="table">
          <thead>
            <tr className="bg-slate-50/50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="px-4 py-3">Rule</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rules.map((rule) => (
              <tr key={rule.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{rule.name}</div>
                  <div className="text-xs text-slate-400">{rule.method === "fixed" ? "Fixed amount" : "Percentage of salary"}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-700">{rule.destinationType === "wallet" ? "Wallet" : "Beneficiary"}</div>
                  <div className="text-xs text-slate-400">{rule.destinationId}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                    {rule.method === "fixed" ? `₦${formatNaira(rule.value)}` : `${rule.value}%`}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{rule.priority}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      rule.status === "active"
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {rule.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onView(rule)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      aria-label="View rule"
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      onClick={() => onEdit(rule)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      aria-label="Edit rule"
                    >
                      <Edit2 className="size-4" />
                    </button>
                    <button
                      onClick={() => onToggle(rule)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      aria-label={rule.status === "active" ? "Pause rule" : "Resume rule"}
                    >
                      <Check className="size-4" />
                    </button>
                    <button
                      onClick={() => onDelete(rule)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                      aria-label="Delete rule"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}