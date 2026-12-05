import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import { useAdminOverview, useAdminUsers } from "@/api/hooks/admin";
import type { AdminUserRow } from "@/api/endpoints/admin";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { TableFooter } from "@/components/shared/TableFooter";
import { TableStateRows } from "@/components/shared/TableStateRows";
import { PayInModal } from "@/features/admin/PayInModal";
import { Segmented, SearchBox, TableCard } from "@/features/destinations/components/Toolbar";
import { useListPage } from "@/hooks/useListPage";
import { formatNaira, formatOrdinal, formatTableDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type Verification = "all" | "verified" | "unverified";

function ActionCell({ u, onPay }: { u: AdminUserRow; onPay: (u: AdminUserRow) => void }) {
  if (u.payIn.paid) return <span className="font-medium text-green-600">Paid</span>;
  if (u.payIn.eligible) {
    return (
      <button
        type="button"
        onClick={() => onPay(u)}
        className="rounded-lg bg-brand px-3.5 py-1.5 text-xs font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Pay salary
      </button>
    );
  }
  const reason = u.payIn.reason || (u.verified ? "No active salary account yet" : "User isn't verified");
  return (
    <span className="inline-flex flex-col items-end">
      <button type="button" disabled title={reason} className="cursor-not-allowed rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-400">
        Pay salary
      </button>
      <span className="sr-only">Not eligible: {reason}</span>
    </span>
  );
}

export default function ManageUsersPage() {
  const overview = useAdminOverview();
  const { search, debounced, filter: verification, page, setPage, handleSearchChange, handleFilterChange } = useListPage<Verification>({ defaultFilter: "all" });
  const [payUser, setPayUser] = useState<AdminUserRow | null>(null);
  const { data, isPending, isError, isFetching, refetch } = useAdminUsers({ page, limit: 10, search: debounced, verification });
  const items = data?.items ?? [];
  const o = overview.data;
  const rate = o && o.total > 0 ? Math.round((o.verified / o.total) * 100) : 0;
  const filtered = !!debounced || verification !== "all";

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <PageHeader
        title="Users"
        titleClassName="font-arimo text-[28px] text-slate-900"
        breadcrumb={
          <>
            <Link to="/admin" className="text-brand hover:underline">Dashboard</Link>
            <span aria-hidden="true"> / </span>
            <span>Manage Users</span>
          </>
        }
      />

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard title="Total Users" value={o?.total} note="Enrolled Employees" loading={overview.isPending} onClick={() => handleFilterChange("all")} />
        <StatCard title="Verified Users" value={o?.verified} note={`${rate}% verification rate`} loading={overview.isPending} onClick={() => handleFilterChange("verified")} />
        <StatCard title="Pending Verification" value={o?.unverified} note="Pending compliance ID review" loading={overview.isPending} onClick={() => handleFilterChange("unverified")} />
      </div>

      <div className="mt-6 rounded-[28px] border border-slate-200 bg-white/70 p-3">
        <TableCard
          title="All Employee"
          tools={
            <>
              <SearchBox value={search} onChange={handleSearchChange} label="Search employees by name or email" />
              <Segmented
                label="Filter by verification"
                value={verification}
                onChange={handleFilterChange}
                options={[{ value: "all", label: "All" }, { value: "verified", label: "Verified" }, { value: "unverified", label: "Unverified" }]}
              />
            </>
          }
          footer={<TableFooter shown={items.length} total={data?.total ?? items.length} noun="employees" page={page} pages={data?.pages ?? 1} onPage={setPage} />}
        >
          <table className={cn("w-full min-w-[1100px] text-left text-sm transition-opacity", isFetching && !isPending && "opacity-70")}>
            <thead className="text-xs text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-4 font-normal">Employee</th>
                <th scope="col" className="px-3 py-4 font-normal">Country</th>
                <th scope="col" className="px-3 py-4 font-normal">Date Joined</th>
                <th scope="col" className="px-3 py-4 font-normal">KYC Verification</th>
                <th scope="col" className="px-3 py-4 font-normal">Salary Account</th>
                <th scope="col" className="px-3 py-4 font-normal">Total Amount paid</th>
                <th scope="col" className="px-3 py-4 font-normal">Pay date</th>
                <th scope="col" className="px-3 py-4 font-normal">Salary Amount</th>
                <th scope="col" className="px-5 py-4 text-right font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              <TableStateRows
                colSpan={9}
                loading={isPending}
                error={isError}
                onRetry={() => void refetch()}
                empty={items.length === 0}
                emptyTitle={filtered ? "No matching users" : "No users yet"}
                emptyText={filtered ? "Try a different search or filter." : "Registered employees will appear here."}
                errorLabel="users"
                skeletonRows={5}
              />
              {items.map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="px-5 py-3.5">
                    <span className="block text-slate-900">{u.name}</span>
                    <span className="block max-w-[150px] truncate text-xs text-slate-500">{u.email}</span>
                  </td>
                  <td className="px-3 py-3.5 text-slate-800">{u.country || "-"}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-800">{u.joinedAt ? formatTableDate(u.joinedAt) : "-"}</td>
                  <td className="px-3 py-3.5">
                    <span className={cn("block text-xs font-medium", u.verified ? "text-green-600" : "text-slate-500")}>{u.verified ? "Verified" : "Unverified"}</span>
                    {u.kycNote && <span className="block text-[11px] text-slate-500">{u.kycNote}</span>}
                  </td>
                  <td className="px-3 py-3.5">
                    <span className="block text-slate-900">{u.bankName ? `${u.bankName} / PaySplit` : "-"}</span>
                    {u.accountMasked && <span className="block text-[11px] text-slate-500">{u.accountMasked} {u.currency}</span>}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-medium text-slate-900">{formatNaira(u.salaryPaid)}</td>
                  <td className="px-3 py-3.5 text-slate-800">{u.payday ? formatOrdinal(u.payday) : "-"}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-medium text-slate-900">{u.salaryAmount ? formatNaira(u.salaryAmount) : "-"}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <ActionCell u={u} onPay={setPayUser} />
                      <Link to={`/admin/users/${u.id}`} aria-label={`View ${u.name}`} className="grid size-8 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand">
                        <Eye size={17} aria-hidden="true" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      </div>

      {payUser && <PayInModal user={payUser} onClose={() => setPayUser(null)} />}
    </main>
  );
}