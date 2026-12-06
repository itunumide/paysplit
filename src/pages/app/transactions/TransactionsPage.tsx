import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Upload } from "lucide-react";
import type { TxKind, TxType } from "@/api/endpoints/transactions";
import { useTransactions } from "@/api/hooks/transactions";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { TransactionDetailsDrawer } from "@/features/transactions/TransactionDetailsDrawer";
import { TransactionFilterBar } from "@/components/transactions/TransactionFilterBar";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTransactionExport } from "@/hooks/useTransactionExport";
import { cn } from "@/lib/utils";

const LIMIT = 10;

const TABS: { value: TxType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "wallet", label: "Wallet" },
  { value: "beneficiary", label: "Beneficiary" },
];

const KIND: Record<
  TxKind,
  { icon: React.ElementType; wrap: string; amount: string }
> = {
  salary: {
    icon: ArrowDownLeft,
    wrap: "bg-green-50 text-green-600",
    amount: "text-green-600",
  },
  wallet: {
    icon: ArrowUpRight,
    wrap: "bg-sky-50 text-brand",
    amount: "text-brand",
  },
  beneficiary: {
    icon: ArrowUpRight,
    wrap: "bg-red-50 text-red-500",
    amount: "text-red-500",
  },
} as const;

export default function TransactionsPage() {
  const [params, setParams] = useSearchParams();
  const rawType = params.get("type");
  const type: TxType = TABS.some((t) => t.value === rawType)
    ? (rawType as TxType)
    : "all";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const q = params.get("q") ?? "";
  const tx = params.get("tx");

  // Filters live in the URL, so a refresh or a shared link shows the same view.
  const update = (patch: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === "") next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );

  const [search, setSearch] = useState(q);
  const debounced = useDebouncedValue(search);
  useEffect(() => {
    if (debounced !== q) update({ q: debounced, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const { data, isPending, isError, isFetching, refetch } = useTransactions({
    page,
    limit: LIMIT,
    type,
    search: q,
  });
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  const { exporting, exportError, exportStatement } = useTransactionExport();
  async function handleExport() {
    await exportStatement({ type, search: q }, "paysplit-statement.csv");
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      
      <PageHeader
        title="Transactions"
        breadcrumb={<><Link to="/app" className="text-[#2fa3f7] hover:underline">Dashboard</Link> <span className="text-slate-500">/</span> Transactions</>}
        actions={
          <div className="flex flex-col items-end gap-1">
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="flex h-14 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60"
            >
              <Upload size={16} aria-hidden="true" />{" "}
              {exporting ? "Exporting…" : "Export Statement CSV"}
            </button>
            {exportError && (
              <p role="alert" className="text-xs text-red-600">
                {exportError}
              </p>
            )}
          </div>
        }
      />

      <section
        aria-labelledby="history-title"
        className="mt-6 rounded-[28px] border border-slate-200 bg-white/70 p-3"
      >
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:flex-nowrap">
            <TransactionFilterBar
              tabs={TABS}
              value={type}
              onChange={(v) =>
                update({ type: v === "all" ? null : v, page: null })
              }
              search={search}
              onSearchChange={setSearch}
            />
          </div>

          <div
            className={cn(
              "overflow-x-auto rounded-2xl border border-slate-200 bg-white transition-opacity",
              isFetching && !isPending && "opacity-70",
            )}
          >
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-4 font-normal">
                    Reference
                  </th>
                  <th scope="col" className="px-3 py-4 font-normal">
                    Destination
                  </th>
                  <th scope="col" className="px-3 py-4 font-normal">
                    Category
                  </th>
                  <th scope="col" className="px-3 py-4 font-normal">
                    Date
                  </th>
                  <th scope="col" className="px-3 py-4 font-normal">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-4 font-normal">
                    Amount
                  </th>
                  <th scope="col" className="w-12 px-3 py-4">
                    <span className="sr-only">Open details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isPending &&
                  Array.from({ length: 6 }, (_, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td colSpan={7} className="px-5 py-3.5">
                        <Skeleton className="h-6 w-full" />
                      </td>
                    </tr>
                  ))}

                {!isPending && isError && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-14 text-center text-sm text-red-600"
                      role="alert"
                    >
                      Couldn&rsquo;t load transactions.{" "}
                      <button
                        type="button"
                        onClick={() => void refetch()}
                        className="underline"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                )}

                {!isPending && !isError && items.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-14 text-center">
                      <p className="font-semibold text-slate-900">
                        {q || type !== "all"
                          ? "No matching transactions"
                          : "No transactions yet"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {q || type !== "all"
                          ? "Try a different search or filter."
                          : "Your salary, splits and transfers will show up here."}
                      </p>
                    </td>
                  </tr>
                )}

                {!isPending && !isError && items.length > 0 && (
                  <>
                    {items.map((t) => (
                      <TransactionRow
                        key={t.id}
                        item={t}
                        kindConfig={KIND}
                        onOpen={(id) => update({ tx: id })}
                      />
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
            <p className="text-xs text-slate-500" aria-live="polite">
              {items.length > 0
                ? `Showing ${items.length} of ${total.toLocaleString()} activity entries`
                : ""}
            </p>
            <Pagination
              page={page}
              pages={data?.pages ?? 1}
              onChange={(p) => update({ page: p === 1 ? null : String(p) })}
            />
          </div>
        </div>
      </section>

      {tx && (
        <TransactionDetailsDrawer
          id={tx}
          onClose={() => update({ tx: null })}
        />
      )}
    </main>
  );
}
