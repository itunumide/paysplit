import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy, Eye, EyeOff, RotateCcw } from "lucide-react";
import { useBeneficiary, useBeneficiaryTransactions } from "@/api/hooks/destinations";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { editRulePath, newRulePath } from "@/features/destinations/utils/wallet-theme";
import { TableCard } from "@/features/destinations/components/Toolbar";
import { TransactionDetailsDrawer } from "@/features/transactions/TransactionDetailsDrawer";
import { TransactionTable } from "@/features/destinations/components/TransactionTable";
import { formatDay, formatNaira } from "@/lib/format";
import { useState } from "react";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}:</dt>
      <dd className="mt-0.5 text-sm font-semibold text-slate-900">{value || "-"}</dd>
    </div>
  );
}

export default function BeneficiaryDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = useBeneficiary(id);
  const b = query.data;
  const [page, setPage] = useState(1);
  const [txId, setTxId] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState(false);
  const history = useBeneficiaryTransactions(id, { page, limit: 10 });

  const shown = reveal && b?.accountNumber ? b.accountNumber : b?.accountMasked ?? "";

  async function copy() {
    if (!b?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(b.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <h1 className="font-arimo text-[28px] text-slate-900">Destinations</h1>
      <nav aria-label="Breadcrumb" className="mt-1 text-xs text-slate-500">
        <Link to="/app" className="text-brand hover:underline">Dashboard</Link>
        <span aria-hidden="true"> / </span>
        <Link to="/app/destinations?tab=beneficiaries" className="text-brand hover:underline">Destinations</Link>
        <span aria-hidden="true"> / </span>
        <span>{b?.name ?? "Beneficiary"}</span>
      </nav>

      {query.isError ? (
        <div role="alert" className="mt-6 rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-900">We couldn&rsquo;t find this beneficiary.</p>
          <div className="mt-4 flex justify-center gap-4 text-sm">
            <button type="button" onClick={() => void query.refetch()} className="font-medium text-brand hover:underline">Try again</button>
            <Link to="/app/destinations?tab=beneficiaries" className="font-medium text-slate-700 hover:underline">Back to destinations</Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-[28px] border border-slate-200 bg-white/70 p-3 sm:p-5">
          <div className="mb-4 flex items-center gap-3">
            <button type="button" onClick={() => navigate("/app/destinations?tab=beneficiaries")} aria-label="Back to destinations" className="grid size-9 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand">
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <h2 className="text-xl text-slate-900">{b?.name ?? <Skeleton className="h-6 w-40" />}</h2>
            {b?.status === "paused" && <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Paused</span>}
          </div>

          <div className="grid gap-5 lg:grid-cols-[370px_minmax(0,1fr)]">
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2">
                <div className="rounded-xl bg-gradient-to-b from-sky-50 to-white p-5">
                  <p className="text-[15px] text-slate-700">Total Allocated</p>
                  {query.isPending ? <Skeleton className="mt-6 h-9 w-44" /> : <p className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">{formatNaira(b?.totalAllocated ?? 0)}</p>}
                  <p className="mt-1 text-xs text-slate-500">Cumulative salary split</p>
                </div>

                <h3 className="px-3 pb-2 pt-5 text-[17px] text-slate-800">Linked Rule</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  {b?.rule ? (
                    <>
                      <p className="text-xs text-slate-500">Allocation Method &amp; Value</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900">
                        {b.rule.method === "fixed" ? formatNaira(b.rule.value) : `${b.rule.value}%`}
                      </p>
                      <Link to={editRulePath(b.rule.id)} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-brand text-sm text-brand hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                        <RotateCcw size={14} aria-hidden="true" /> Reconfigure Rule
                      </Link>
                      {b.rule.updatedAt && <p className="mt-3 text-xs text-slate-500">Last Modified: {formatDay(b.rule.updatedAt)}</p>}
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-slate-600">{query.isPending ? "Loading&hellip;" : "No split rule yet."}</p>
                      {b && (
                        <Link to={newRulePath("beneficiary", id)} className="mt-3 flex h-10 w-full items-center justify-center rounded-xl bg-brand text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                          Create Rule
                        </Link>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500">Account Number:</p>
                      {query.isPending ? <Skeleton className="mt-2 h-9 w-44" /> : <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{shown}</p>}
                    </div>
                    <div className="flex gap-1">
                      {b?.accountNumber && (
                        <>
                          <button type="button" onClick={() => setReveal((r) => !r)} aria-label={reveal ? "Hide account number" : "Show account number"} aria-pressed={reveal} className="grid size-8 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand">
                            {reveal ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                          </button>
                          <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy account number"} className="grid size-8 place-items-center rounded-lg text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand">
                            {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                          </button>
                          <span className="sr-only" aria-live="polite">{copied ? "Account number copied" : ""}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <dl className="mt-4 space-y-3">
                    <Detail label="Account Name" value={b?.accountName ?? ""} />
                    <Detail label="Bank Name" value={b?.bankName ?? ""} />
                    <Detail label="Category" value={b?.category ?? ""} />
                    <Detail label="Narration" value={b?.narration ?? ""} />
                  </dl>
                </div>
              </div>
            </div>

            <TableCard
              title="Transfer History"
              footer={
                <>
                  <p className="text-xs text-slate-500" aria-live="polite">
                    {history.data && history.data.items.length > 0 ? `Showing ${history.data.items.length} of ${history.data.total.toLocaleString()} transfers` : ""}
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
                forceKind="beneficiary"
                rowIcon="download"
                emptyTitle="No transfers yet"
                emptyText="Transfers to this beneficiary will show up here after your next split."
              />
            </TableCard>
          </div>
        </div>
      )}

      {txId && <TransactionDetailsDrawer id={txId} onClose={() => setTxId(null)} />}
    </main>
  );
}