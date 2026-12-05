import { useWalletsFull, useWalletActivity } from "@/api/hooks/destinations";
import { Skeleton } from "@/components/shared/Skeleton";
import { Pagination } from "@/components/shared/Pagination";
import { SearchBox, Segmented, TableCard } from "./Toolbar";
import { TransactionTable } from "./TransactionTable";
import { TransactionDetailsDrawer } from "@/features/transactions/TransactionDetailsDrawer";
import { WalletCard } from "./WalletCard";
import { useListPage } from "../hooks/useListPage";
import { useState } from "react";

export function WalletsTab({ onCreate }: { onCreate: () => void }) {
  const wallets = useWalletsFull();
  const { search, debounced, filter: direction, page, limit, setPage, handleSearchChange, handleFilterChange } = useListPage({
    defaultFilter: "all" as "all" | "in" | "out",
  });
  const [txId, setTxId] = useState<string | null>(null);
  const activity = useWalletActivity({ page, limit, direction, search: debounced });

  return (
    <div className="space-y-6">
      {wallets.isPending && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-3xl" />)}
        </div>
      )}
      {wallets.isError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Couldn&rsquo;t load your wallets.{" "}
          <button type="button" onClick={() => void wallets.refetch()} className="underline">Retry</button>
        </p>
      )}
      {wallets.isSuccess && wallets.data.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="font-semibold text-slate-900">No wallet yet</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">Create a wallet to start putting a part of every salary towards a goal.</p>
          <button type="button" onClick={onCreate} className="mt-4 h-11 rounded-xl bg-brand px-5 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            Create Wallet
          </button>
        </div>
      )}
      {wallets.isSuccess && wallets.data.length > 0 && (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {wallets.data.map((w) => (
            <li key={w.id}><WalletCard w={w} /></li>
          ))}
        </ul>
      )}

      <TableCard
        title="All Wallet Activity"
        tools={
          <>
            <SearchBox value={search} onChange={handleSearchChange} label="Search wallet activity" />
            <Segmented
              label="Filter by direction"
              value={direction}
              onChange={handleFilterChange}
              options={[{ value: "all", label: "All" }, { value: "in", label: "Money in" }, { value: "out", label: "Money out" }]}
            />
          </>
        }
        footer={
          <>
            <p className="text-xs text-slate-500" aria-live="polite">
              {activity.data && activity.data.items.length > 0 ? `Showing ${activity.data.items.length} of ${activity.data.total.toLocaleString()} activity entries` : ""}
            </p>
            <Pagination page={page} pages={activity.data?.pages ?? 1} onChange={setPage} />
          </>
        }
      >
        <TransactionTable
          items={activity.data?.items ?? []}
          loading={activity.isPending}
          fetching={activity.isFetching}
          error={activity.isError}
          onRetry={() => void activity.refetch()}
          onOpen={setTxId}
          emptyTitle={debounced || direction !== "all" ? "No matching activity" : "No wallet activity yet"}
          emptyText={debounced || direction !== "all" ? "Try a different search or filter." : "Allocations and moves will show up here."}
        />
      </TableCard>

      {txId && <TransactionDetailsDrawer id={txId} onClose={() => setTxId(null)} />}
    </div>
  );
}