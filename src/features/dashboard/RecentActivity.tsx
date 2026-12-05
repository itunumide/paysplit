import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, ChevronRight, Search } from "lucide-react";
import { useRecentTransactions } from "@/api/hooks/dashboard";
import type { ActivityType } from "@/api/endpoints/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DashboardError } from "@/components/dashboard/DashboardError";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatDay, formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";

const TABS: { value: ActivityType; label: string }[] = [
  { value: "all", label: "All Transactions" },
  { value: "wallet", label: "Wallets" },
  { value: "beneficiary", label: "Beneficiaries" },
];

export function RecentActivity() {
  const [type, setType] = useState<ActivityType>("all");
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search);
  const { data, isPending, isError, refetch } = useRecentTransactions(type, debounced);
  const items = data?.items ?? [];

  if (isPending) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="activity-title" className="text-[15px] text-slate-700">
            Recent Activity &amp; Splits
          </h2>
          <div className="flex items-center gap-4 text-xs text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" /> Wallets
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-slate-900" aria-hidden="true" /> Beneficiaries
            </span>
          </div>
        </div>
        <div className="mt-4 h-32"><Skeleton className="h-full w-full rounded-md" /></div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <DashboardError message="Couldn't load activity." onRetry={() => void refetch()} className="py-8 text-center" />
      </section>
    );
  }

  return (
    <section aria-labelledby="activity-title" className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="activity-title" className="text-[15px] text-slate-700">
          Recent Activity &amp; Splits
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search activity"
              className="h-10 w-40 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
            />
          </div>
          <div role="group" aria-label="Filter activity" className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={type === t.value}
                onClick={() => setType(t.value)}
                className={cn(
                  "rounded-[10px] px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand",
                  type === t.value ? "bg-white font-medium text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-normal">Destination / Rule</th>
              <th scope="col" className="px-4 py-3 font-normal">Category</th>
              <th scope="col" className="px-4 py-3 font-normal">Date</th>
              <th scope="col" className="px-4 py-3 font-normal">Status</th>
              <th scope="col" className="px-4 py-3 font-normal">Amount</th>
              <th scope="col" className="w-10 px-2 py-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center">
                  <EmptyState title="No activity yet" description="Activities will be displayed here." />
                </td>
              </tr>
            )}
            {items.map((t) => {
              return (
                <tr key={t.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2.5 text-slate-800">
                      <span className="grid size-6 place-items-center rounded-full bg-brand/10 text-brand">
                        <ArrowLeftRight size={13} aria-hidden="true" />
                      </span>
                      {t.name}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {t.category && (
                      <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700">{t.category}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{t.date ? formatDay(t.date) : "-"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 font-medium text-brand">
                    {t.amount > 0 ? "+" : t.amount < 0 ? "-" : ""}
                    {formatNaira(Math.abs(t.amount))}
                  </td>
                  <td className="px-2 py-3">
                    <Link to={`/app/transactions/${t.id}`} aria-label={`View ${t.name} transaction`} className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100">
                      <ChevronRight size={16} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span>{items.length > 0 ? `Showing ${items.length} of ${data?.total ?? items.length} activity entries` : ""}</span>
        <Link to="/app/transactions" className="flex items-center gap-0.5 text-brand hover:underline">
          View Full Ledger <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
