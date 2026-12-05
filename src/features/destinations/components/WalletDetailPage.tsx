import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, SquarePen, Undo2 } from "lucide-react";
import { useWallet, useWalletTransactions } from "@/api/hooks/destinations";
import { GoalBar } from "@/features/destinations/components/GoalBar";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { MoveFundsModal } from "@/features/destinations/components/MoveFundsModal";
import { SearchBox, Segmented, TableCard } from "@/features/destinations/components/Toolbar";
import { WalletFormModal } from "@/features/destinations/components/WalletFormModal";
import { editRulePath, newRulePath } from "@/features/destinations/utils/wallet-theme";
import { TransactionDetailsDrawer } from "@/features/transactions/TransactionDetailsDrawer";
import { TransactionTable } from "@/features/destinations/components/TransactionTable";
import { useDetailPage } from "@/features/destinations/hooks/useDetailPage";
import { formatDay, formatNaira } from "@/lib/format";
import { useState } from "react";

function Stat({ title, value, note, loading }: { title: string; value: string; note: string; loading: boolean }) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50 to-white p-5">
      <p className="text-[15px] text-slate-700">{title}</p>
      {loading ? <Skeleton className="mt-6 h-9 w-40" /> : <p className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>}
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  );
}

export default function WalletDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const wallet = useWallet(id);
  const w = wallet.data;

  const { search, debounced, filter, page, limit, setPage, txId, setTxId, handleSearchChange, handleFilterChange } = useDetailPage({
    defaultFilter: "all" as "all" | "allocated" | "moved",
  });
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);
  const history = useWalletTransactions(id, { page, limit, filter, search: debounced });

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <h1 className="font-arimo text-[28px] text-slate-900">Destinations</h1>
      <nav aria-label="Breadcrumb" className="mt-1 text-xs text-slate-500">
        <Link to="/app" className="text-brand hover:underline">Dashboard</Link>
        <span aria-hidden="true"> / </span>
        <Link to="/app/destinations" className="text-brand hover:underline">Destinations</Link>
        <span aria-hidden="true"> / </span>
        <span>{w?.name ?? "Wallet"}</span>
      </nav>

      {wallet.isError ? (
        <div role="alert" className="mt-6 rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-900">We couldn&rsquo;t find this wallet.</p>
          <p className="mt-1 text-sm text-slate-500">It may have been deleted, or the connection dropped.</p>
          <div className="mt-4 flex justify-center gap-4 text-sm">
            <button type="button" onClick={() => void wallet.refetch()} className="font-medium text-brand hover:underline">Try again</button>
            <Link to="/app/destinations" className="font-medium text-slate-700 hover:underline">Back to destinations</Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5 rounded-[28px] border border-slate-200 bg-white/70 p-3 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => navigate("/app/destinations")} aria-label="Back to destinations" className="grid size-9 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand">
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
              <h2 className="text-xl text-slate-900">{w?.name ?? <Skeleton className="h-6 w-40" />}</h2>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" disabled={!w} onClick={() => setEditing(true)} className="flex h-11 items-center gap-2 rounded-xl px-4 text-sm text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50">
                <SquarePen size={16} aria-hidden="true" /> Edit Wallet
              </button>
              <button type="button" disabled={!w || w.balance <= 0} onClick={() => setMoving(true)} className="flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50">
                <Undo2 size={16} aria-hidden="true" /> Move
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat title="Available Balance" value={formatNaira(w?.balance ?? 0)} note="Available in wallet" loading={wallet.isPending} />
            <Stat title="Total Allocated" value={formatNaira(w?.totalAllocated ?? 0)} note="Cumulative salary split" loading={wallet.isPending} />
            <Stat title="Total Moved back" value={formatNaira(w?.totalMovedBack ?? 0)} note="Transferred to main salary" loading={wallet.isPending} />
            <div className="rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50 to-white p-5">
              <p className="text-[15px] text-slate-700">Goal Progress Target</p>
              {wallet.isPending ? (
                <Skeleton className="mt-6 h-9 w-full" />
              ) : w?.target ? (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-slate-600">Target: {formatNaira(w.target)}</span>
                    <span className="font-semibold text-slate-900">{w.percent}%</span>
                  </div>
                  <GoalBar percent={w.percent} />
                </div>
              ) : (
                <p className="mt-6 text-sm text-slate-500">No target set. Use Edit Wallet to add one.</p>
              )}
            </div>
          </div>

          <section aria-labelledby="rule-title">
            <h3 id="rule-title" className="mb-3 px-1 text-[17px] text-slate-800">Linked Rule</h3>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              {w?.rule ? (
                <>
                  <div>
                    <p className="text-xs text-slate-500">Allocation Method/Value</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">
                      {w.rule.method === "fixed" ? formatNaira(w.rule.value) : `${w.rule.value}%`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {w.rule.updatedAt && <p className="text-xs text-slate-500">Last Modified: {formatDay(w.rule.updatedAt)}</p>}
                    <Link to={editRulePath(w.rule.id)} className="flex h-10 items-center rounded-xl border border-brand px-4 text-sm text-brand hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                      Reconfigure Rule
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-slate-600">{wallet.isPending ? "Loading&hellip;" : "No split rule yet. Salary won't be split into this wallet until you add one."}</p>
                  {w && (
                    <Link to={newRulePath("wallet", id)} className="flex h-10 items-center rounded-xl bg-brand px-4 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                      Create Rule
                    </Link>
                  )}
                </>
              )}
            </div>
          </section>

          <TableCard
            title="Wallet Transaction History"
            tools={
              <>
                <SearchBox value={search} onChange={handleSearchChange} label="Search wallet transactions" />
                <Segmented
                  label="Filter transactions"
                  value={filter}
                  onChange={handleFilterChange}
                  options={[{ value: "all", label: "All" }, { value: "allocated", label: "Allocated" }, { value: "moved", label: "Moved" }]}
                />
              </>
            }
            footer={
              <>
                <p className="text-xs text-slate-500" aria-live="polite">
                  {history.data && history.data.items.length > 0 ? `Showing ${history.data.items.length} of ${history.data.total.toLocaleString()} activity entries` : ""}
                </p>
                <Pagination page={page} pages={history.data?.pages ?? 1} onChange={setPage} />
              </>
            }
          >
            <TransactionTable
              items={history.data?.items ?? []}
              loading={history.isPending}
              fetching={history.isFetching}
              error={history.isError}
              onRetry={() => void history.refetch()}
              onOpen={setTxId}
              emptyTitle={debounced || filter !== "all" ? "No matching transactions" : "No transactions yet"}
              emptyText={debounced || filter !== "all" ? "Try a different search or filter." : "Allocations to this wallet will show up here."}
            />
          </TableCard>
        </div>
      )}

      {editing && w && <WalletFormModal wallet={w} onClose={() => setEditing(false)} />}
      {moving && w && <MoveFundsModal wallet={{ id, name: w.name, balance: w.balance }} onClose={() => setMoving(false)} />}
      {txId && <TransactionDetailsDrawer id={txId} onClose={() => setTxId(null)} />}
    </main>
  );
}