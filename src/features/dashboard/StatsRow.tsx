import { useState } from "react";
import { ArrowUp, Eye, EyeOff } from "lucide-react";
import { useSummary, useSalaryAccount } from "@/api/hooks/dashboard";
import { useUiStore } from "@/store/ui.store";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatValue } from "@/components/dashboard/StatCard";
import { formatDay, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatsRow() {
  const summary = useSummary();
  const account = useSalaryAccount();
  const openModal = useUiStore((s) => s.open);
  const [hidden, setHidden] = useState(false);
  const s = summary.data;
  const loading = summary.isPending;
  const unavailable = !s?.fundStatus || /unavail/i.test(s.fundStatus);
  const last4 = account.data?.accountNumber.slice(-4);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,300px))]">
      <div className="flex flex-col justify-center py-2">
        <p className="text-sm text-slate-700">Salary Account Balance</p>
        <div className="mt-2 flex items-center gap-3">
          <StatValue loading={loading}>
            <p className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              {hidden ? "••••••" : formatNaira(s?.balance ?? 0)}
            </p>
          </StatValue>
          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            aria-label={hidden ? "Show balance" : "Hide balance"}
            aria-pressed={hidden}
            className="grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand"
          >
            {hidden ? <EyeOff size={22} aria-hidden="true" /> : <Eye size={22} aria-hidden="true" />}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {last4 ? `*****${last4}` : "No salary account yet"}{" "}
          <button type="button" onClick={() => openModal("account")} className="ml-1 text-brand hover:underline">
            View Account Details
          </button>
        </p>
      </div>

      <StatCard to="/app/split-rules" title="Split Allocation">
        <StatValue loading={loading}>
          <p className="text-3xl font-semibold tracking-tight text-slate-900">{formatNaira(s?.splitAmount ?? 0)}</p>
          <p className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>{s?.splitRules ? `${s.splitRules} Split running` : "No set rule"}</span>
            {s?.percentOfSalary ? (
              <span className="flex items-center gap-0.5 text-green-600">
                <ArrowUp size={12} aria-hidden="true" /> {s.percentOfSalary}% of Salary
              </span>
            ) : null}
          </p>
        </StatValue>
      </StatCard>

      <StatCard to="/app/destinations" title="Total in Wallets">
        <StatValue loading={loading}>
          <p className="text-3xl font-semibold tracking-tight text-slate-900">{formatNaira(s?.walletsTotal ?? 0)}</p>
          <p className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>Active wallets</span>
            <span className="text-slate-700">
              {s?.activeWallets ? `${s.targetWallets} Target wallets` : "No wallet created"}
            </span>
          </p>
        </StatValue>
      </StatCard>

      <StatCard to="/app/split-rules" title="Expected Next Split Run">
        <StatValue loading={loading}>
          <p className="text-3xl font-semibold tracking-tight text-slate-900">
            {s?.nextSplitDate ? formatDay(s.nextSplitDate) : "-"}
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            Fund Status:
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                unavailable ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"
              )}
            >
              {s?.fundStatus || "Unavailable"}
            </span>
          </p>
        </StatValue>
      </StatCard>
    </div>
  );
}
