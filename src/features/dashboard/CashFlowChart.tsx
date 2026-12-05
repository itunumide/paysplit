import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { useCashFlow } from "@/api/hooks/dashboard";
import type { CashFlowPoint, CashFlowRange } from "@/api/endpoints/dashboard";
import { formatCompactNaira, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DashboardError } from "@/components/dashboard/DashboardError";
import { Skeleton } from "@/components/ui/skeleton";

const RANGES: { value: CashFlowRange; label: string }[] = [
  { value: "9m", label: "Last 9 months" },
  { value: "30d", label: "Last 30 days" },
  { value: "7d", label: "Last 7 days" },
];

const EMPTY_MAX = 6_500_000;

function placeholderMonths(): CashFlowPoint[] {
  const now = new Date();
  return Array.from({ length: 9 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 8 + i, 1);
    const label = `${d.toLocaleDateString("en-US", { month: "short" })} ${String(d.getFullYear()).slice(2)}`;
    return { label, wallets: 0, beneficiaries: 0 };
  });
}

function niceMax(value: number): number {
  if (value <= 0) return EMPTY_MAX;
  const pow = 10 ** Math.floor(Math.log10(value));
  const n = value / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

export function CashFlowChart() {
  const [range, setRange] = useState<CashFlowRange>("9m");
  const [active, setActive] = useState<number | null>(null);
  const query = useCashFlow(range);

  const points = query.data?.points.length ? query.data.points : placeholderMonths();
  const hasData = points.some((p) => p.wallets > 0 || p.beneficiaries > 0);
  const max = niceMax(Math.max(0, ...points.flatMap((p) => [p.wallets, p.beneficiaries])));
  const lastWithData = points.reduce((acc, p, i) => (p.wallets > 0 || p.beneficiaries > 0 ? i : acc), -1);
  const activeIdx = hasData ? Math.min(active ?? lastWithData, points.length - 1) : -1;
  const ticks = [max, max / 2, 0, -max / 2, -max];
  const change = query.data?.changePercent;

  if (query.isPending) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="cashflow-title" className="text-[15px] text-slate-700">
              Salary Allocation &amp; Split Cash Flow
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" /> Wallets
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-slate-900" aria-hidden="true" /> Beneficiaries
            </span>
          </div>
        </div>
        <div className="mt-6 flex h-[260px] gap-2">
          {[...Array(9)].map((_, i) => (
            <Skeleton key={i} className="h-full flex-1 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (query.isError) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <DashboardError message="Couldn't load cash flow." onRetry={() => void query.refetch()} />
      </section>
    );
  }

  return (
    <section aria-labelledby="cashflow-title" className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="cashflow-title" className="text-[15px] text-slate-700">
            Salary Allocation &amp; Split Cash Flow
          </h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-slate-900">
              {formatNaira(query.data?.total ?? 0)}
            </span>
            {change != null && (
              <span className="flex items-center gap-0.5 text-xs text-green-600">
                <ArrowUp size={11} aria-hidden="true" /> {change > 0 ? "+" : ""}
                {change}% <span className="text-slate-500">from last month</span>
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-700">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-brand" aria-hidden="true" /> Wallets
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-slate-900" aria-hidden="true" /> Beneficiaries
          </span>
          <select
            aria-label="Date range"
            value={range}
            onChange={(e) => {
              setRange(e.target.value as CashFlowRange);
              setActive(null);
            }}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus-visible:outline-2 focus-visible:outline-brand"
          >
            {RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex" role="group" aria-label="Cash flow chart">
        <div className="relative h-[260px] w-14 shrink-0 text-[11px] text-slate-500" aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={i} className="absolute right-3 -translate-y-1/2" style={{ top: `${i * 25}%` }}>
              {t < 0 ? "−" : ""}
              {formatCompactNaira(Math.abs(t))}
            </span>
          ))}
        </div>
        <div className="relative h-[260px] min-w-0 flex-1">
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-400" aria-hidden="true" />
          <div className="absolute inset-0 flex">
            {points.map((p, i) => {
              const up = (p.wallets / max) * 46;
              const down = (p.beneficiaries / max) * 46;
              const on = i === activeIdx;
              const tipLeft = i >= points.length - 3;
              return (
                <button
                  key={`${p.label}-${i}`}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  aria-label={`${p.label}: ${formatNaira(p.wallets)} to wallets, ${formatNaira(p.beneficiaries)} to beneficiaries`}
                  className="relative h-full min-w-0 flex-1 border-l border-dashed border-slate-100 first:border-l-0 focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span
                    className={cn(
                      "absolute bottom-1/2 left-1/2 w-[62%] -translate-x-1/2 rounded-t-lg",
                      on ? "bg-brand" : "bg-gradient-to-t from-sky-50 to-sky-200/70"
                    )}
                    style={{ height: `${up}%` }}
                  />
                  <span
                    className={cn(
                      "absolute left-1/2 top-1/2 w-[62%] -translate-x-1/2 rounded-b-lg",
                      on ? "bg-slate-900" : "bg-gradient-to-b from-slate-200 to-slate-100"
                    )}
                    style={{ height: `${down}%` }}
                  />
                  {on && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-[28%] z-10 w-44 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs shadow-lg",
                        tipLeft ? "right-full mr-2" : "left-full ml-2"
                      )}
                    >
                      <span className="block text-slate-500">{p.label}</span>
                      <span className="mt-1.5 flex items-center gap-1.5 font-semibold text-slate-900">
                        <span className="size-2 rounded-full bg-brand" /> +{formatNaira(p.wallets)}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 font-semibold text-slate-900">
                        <span className="size-2 rounded-full bg-slate-900" /> −{formatNaira(p.beneficiaries)}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex pl-14 text-[11px] text-slate-500" aria-hidden="true">
        {points.map((p, i) => (
          <span key={`${p.label}-${i}`} className="mt-3 min-w-0 flex-1 truncate text-center">
            {p.label}
          </span>
        ))}
      </div>
    </section>
  );
}
