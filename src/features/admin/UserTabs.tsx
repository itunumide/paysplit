import { useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  useAdminUserBeneficiaries,
  useAdminUserSplitRules,
  useAdminUserTransactions,
  useAdminUserWalletActivity,
  useAdminUserWallets,
  useAdminVerification,
} from "@/api/hooks/admin";
import type { TxType } from "@/api/endpoints/transactions";
import { Skeleton } from "@/components/shared/Skeleton";
import { StatusPill } from "@/components/shared/StatusPill";
import { TableFooter } from "@/components/shared/TableFooter";
import { TableStateRows } from "@/components/shared/TableStateRows";
import { Segmented, SearchBox, TableCard } from "@/features/destinations/components/Toolbar";
import { TransactionTable } from "@/features/destinations/components/TransactionTable";
import { WalletCard } from "@/features/destinations/components/WalletCard";
import { TransactionDetailsDrawer } from "@/features/transactions/TransactionDetailsDrawer";
import { useListPage } from "@/hooks/useListPage";
import { formatDay, formatMonthDay, formatNaira, formatTableDate } from "@/lib/format";

const th = "px-3 py-4 font-normal";

/* ---------- Transactions ---------- */

export function TransactionsTab({ userId }: { userId: string }) {
  const { search, debounced, filter: type, page, setPage, handleSearchChange, handleFilterChange } = useListPage<TxType>({ defaultFilter: "all" });
  const [txRef, setTxRef] = useState<string | null>(null);
  const q = useAdminUserTransactions(userId, { page, limit: 10, type, search: debounced });
  const items = q.data?.items ?? [];
  const filtered = !!debounced || type !== "all";
  return (
    <>
      <TableCard
        title="Financial Activity"
        tools={
          <>
            <SearchBox value={search} onChange={handleSearchChange} label="Search transactions" />
            <Segmented label="Filter by type" value={type} onChange={handleFilterChange} options={[{ value: "all", label: "All" }, { value: "wallet", label: "Wallet" }, { value: "beneficiary", label: "Beneficiary" }]} />
          </>
        }
        footer={<TableFooter shown={items.length} total={q.data?.total ?? 0} noun="activity entries" page={page} pages={q.data?.pages ?? 1} onPage={setPage} />}
      >
        <TransactionTable
          items={items}
          loading={q.isPending}
          fetching={q.isFetching}
          error={q.isError}
          onRetry={() => void q.refetch()}
          onOpen={(id) => setTxRef(items.find((i) => i.id === id)?.reference ?? id)}
          emptyTitle={filtered ? "No matching transactions" : "No transactions yet"}
          emptyText={filtered ? "Try a different search or filter." : "This user has no financial activity yet."}
        />
      </TableCard>
      {txRef && <TransactionDetailsDrawer id={txRef} onClose={() => setTxRef(null)} />}
    </>
  );
}

/* ---------- Split rules ---------- */

export function SplitTab({ userId }: { userId: string }) {
  const { search, debounced, filter: status, page, setPage, handleSearchChange, handleFilterChange } = useListPage<"all" | "active" | "paused">({ defaultFilter: "all" });
  const q = useAdminUserSplitRules(userId, { page, limit: 10, status, search: debounced });
  const items = q.data?.items ?? [];
  return (
    <TableCard
      title="All Split Rules"
      tools={
        <>
          <SearchBox value={search} onChange={handleSearchChange} label="Search rules" />
          <Segmented label="Filter by status" value={status} onChange={handleFilterChange} options={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, { value: "paused", label: "Paused" }]} />
        </>
      }
      footer={<TableFooter shown={items.length} total={q.data?.total ?? 0} noun="rules" page={page} pages={q.data?.pages ?? 1} onPage={setPage} />}
    >
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-xs text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-4 font-normal">Rule Name</th>
            <th scope="col" className={th}>Destination</th>
            <th scope="col" className={th}>Method</th>
            <th scope="col" className={th}>Date Created</th>
            <th scope="col" className={th}>Allocated This Month</th>
          </tr>
        </thead>
        <tbody>
          <TableStateRows
            colSpan={5}
            loading={q.isPending}
            error={q.isError}
            onRetry={() => void q.refetch()}
            empty={items.length === 0}
            emptyTitle="No split rules"
            emptyText="This user hasn't set up any rules yet."
            errorLabel="rules"
          />
          {items.map((r) => (
            <tr key={r.id} className="border-t border-slate-100">
              <td className="px-5 py-3.5 text-slate-800">{r.name}</td>
              <td className="px-3 py-3.5 text-slate-800">{r.destination}</td>
              <td className="px-3 py-3.5 text-slate-800">{r.method === "fixed" ? formatNaira(r.value) : `${r.value}%`}</td>
              <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">{r.createdAt ? formatTableDate(r.createdAt) : "-"}</td>
              <td className="px-3 py-3.5 font-semibold text-slate-900">{formatNaira(r.allocatedThisMonth)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableCard>
  );
}

/* ---------- Wallets ---------- */

export function WalletsTab({ userId }: { userId: string }) {
  const wallets = useAdminUserWallets(userId);
  const { search, debounced, filter: direction, page, setPage, handleSearchChange, handleFilterChange } = useListPage<"all" | "in" | "out">({ defaultFilter: "all" });
  const [txRef, setTxRef] = useState<string | null>(null);
  const q = useAdminUserWalletActivity(userId, { page, limit: 5, direction, search: debounced });
  const items = q.data?.items ?? [];
  return (
    <div className="space-y-6">
      {wallets.isPending && <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-52 rounded-3xl" />)}</div>}
      {wallets.isError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Couldn&rsquo;t load wallets. <button type="button" onClick={() => void wallets.refetch()} className="underline">Retry</button></p>}
      {wallets.isSuccess && wallets.data.length === 0 && <p className="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-500">This user has no wallets yet.</p>}
      {wallets.isSuccess && wallets.data.length > 0 && (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {wallets.data.map((w) => <li key={w.id}><WalletCard w={w} readOnly /></li>)}
        </ul>
      )}
      <TableCard
        title="All Wallet Activity"
        tools={
          <>
            <SearchBox value={search} onChange={handleSearchChange} label="Search wallet activity" />
            <Segmented label="Filter by direction" value={direction} onChange={handleFilterChange} options={[{ value: "all", label: "All" }, { value: "in", label: "Money in" }, { value: "out", label: "Money out" }]} />
          </>
        }
        footer={<TableFooter shown={items.length} total={q.data?.total ?? 0} noun="activity entries" page={page} pages={q.data?.pages ?? 1} onPage={setPage} />}
      >
        <TransactionTable
          items={items}
          loading={q.isPending}
          fetching={q.isFetching}
          error={q.isError}
          onRetry={() => void q.refetch()}
          onOpen={(id) => setTxRef(items.find((i) => i.id === id)?.reference ?? id)}
          emptyTitle="No wallet activity"
          emptyText="Allocations and moves will show up here."
        />
      </TableCard>
      {txRef && <TransactionDetailsDrawer id={txRef} onClose={() => setTxRef(null)} />}
    </div>
  );
}

/* ---------- Beneficiaries (read-only) ---------- */

export function BeneficiariesTab({ userId }: { userId: string }) {
  const { search, debounced, filter: status, page, setPage, handleSearchChange, handleFilterChange } = useListPage<"all" | "active" | "paused">({ defaultFilter: "all" });
  const q = useAdminUserBeneficiaries(userId, { page, limit: 10, status, search: debounced });
  const items = q.data?.items ?? [];
  return (
    <TableCard
      title="All Beneficiary"
      tools={
        <>
          <SearchBox value={search} onChange={handleSearchChange} label="Search beneficiaries" />
          <Segmented label="Filter by status" value={status} onChange={handleFilterChange} options={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, { value: "paused", label: "Paused" }]} />
        </>
      }
      footer={<TableFooter shown={items.length} total={q.data?.total ?? 0} noun="entries" page={page} pages={q.data?.pages ?? 1} onPage={setPage} />}
    >
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="text-xs text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-4 font-normal">Recipient / Entity</th>
            <th scope="col" className={th}>Bank Name</th>
            <th scope="col" className={th}>Account Number</th>
            <th scope="col" className={th}>Category</th>
            <th scope="col" className={th}>Next split</th>
          </tr>
        </thead>
        <tbody>
          <TableStateRows
            colSpan={5}
            loading={q.isPending}
            error={q.isError}
            onRetry={() => void q.refetch()}
            empty={items.length === 0}
            emptyTitle="No beneficiaries"
            emptyText="This user hasn't saved any recipients yet."
            errorLabel="beneficiaries"
          />
          {items.map((b) => (
            <tr key={b.id} className="border-t border-slate-100">
              <td className="px-5 py-3.5 text-slate-800">
                {b.name}
                {b.status === "paused" && <span className="ml-2 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">Paused</span>}
              </td>
              <td className="px-3 py-3.5 text-slate-800">{b.bankName}</td>
              <td className="px-3 py-3.5 text-slate-800">{b.accountMasked}</td>
              <td className="px-3 py-3.5">{b.category && <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700">{b.category}</span>}</td>
              <td className="px-3 py-3.5 font-medium text-slate-900">{b.nextSplit ? formatMonthDay(b.nextSplit) : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableCard>
  );
}

/* ---------- Profile & Verification ---------- */

function Field2({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}:</dt>
      <dd className="mt-0.5 text-sm font-semibold text-slate-900">{value || "-"}</dd>
    </div>
  );
}

export function ProfileTab({ userId }: { userId: string }) {
  const q = useAdminVerification(userId);
  const d = q.data;
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!d?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(d.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  if (q.isError) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        Couldn&rsquo;t load verification details. <button type="button" onClick={() => void q.refetch()} className="underline">Retry</button>
      </p>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)]">
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-2">
        <h3 className="px-3 pt-3 text-[17px] text-slate-800">Account Details</h3>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-500">Account Number:</p>
              {q.isPending ? <Skeleton className="mt-2 h-9 w-48" /> : <p className="mt-1 text-4xl font-semibold tracking-tight text-slate-900">{d?.accountNumber || "-"}</p>}
            </div>
            {d?.accountNumber && (
              <>
                <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy account number"} className="grid size-8 place-items-center rounded-lg text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand">
                  {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                </button>
                <span className="sr-only" aria-live="polite">{copied ? "Account number copied" : ""}</span>
              </>
            )}
          </div>
          <dl className="mt-4 space-y-3">
            <Field2 label="Account Name" value={d?.accountName ?? ""} />
            <Field2 label="Bank Name" value={d?.bankName ?? ""} />
          </dl>
        </div>
        <h3 className="px-3 pt-2 text-[17px] text-slate-800">Other Details</h3>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <dl className="space-y-3">
            <Field2 label="Salary Amount" value={d?.salaryAmount ? formatNaira(d.salaryAmount) : ""} />
            <Field2 label="Phone Number" value={d?.phone ?? ""} />
            <Field2 label="Government ID / BVN / NIN" value={d?.governmentId ?? ""} />
          </dl>
        </div>
      </div>

      <section aria-labelledby="kyc-title" className="self-start rounded-3xl border border-slate-200 bg-slate-50 p-2">
        <h3 id="kyc-title" className="px-3 py-3 text-[17px] text-slate-800">KYC Verification Checklist:</h3>
        <div className="rounded-2xl border border-slate-200 bg-white">
          {q.isPending && <div className="p-4"><Skeleton className="h-16 w-full" /></div>}
          {d && d.checklist.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No verification steps recorded yet.</p>}
          {d && d.checklist.length > 0 && (
            <ul className="divide-y divide-slate-100">
              {d.checklist.map((c, i) => (
                <li key={`${c.label}-${i}`} className="flex items-start justify-between gap-4 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{c.label}</p>
                    {c.submittedAt && <p className="text-xs text-slate-500">Submitted: {formatDay(c.submittedAt)}</p>}
                  </div>
                  <div className="text-right">
                    <StatusPill status={c.status} />
                    {c.by && <p className="mt-1 text-xs text-slate-500">by: {c.by}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}