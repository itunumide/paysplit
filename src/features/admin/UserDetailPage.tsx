import type { ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAdminUser } from "@/api/hooks/admin";
import { PageHeader } from "@/components/shared/PageHeader";
import { Skeleton } from "@/components/shared/Skeleton";
import { StatCard } from "@/components/shared/StatCard";
import { BeneficiariesTab, ProfileTab, SplitTab, TransactionsTab, WalletsTab } from "@/features/admin/UserTabs";
import { formatNairaPlain, formatOrdinal } from "@/lib/format";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "transactions", label: "Transactions" },
  { value: "split", label: "Split" },
  { value: "wallets", label: "Wallets" },
  { value: "beneficiaries", label: "Beneficiary" },
  { value: "profile", label: "Profile & Verification" },
] as const;
type Tab = (typeof TABS)[number]["value"];

function Stat({ title, value, note, loading }: { title: string; value: ReactNode; note?: ReactNode; loading: boolean }) {
  return <StatCard title={title} value={value} note={note} loading={loading} />;
}

export default function UserDetailPage() {
  const { id = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get("tab");
  const tab: Tab = TABS.some((t) => t.value === rawTab) ? (rawTab as Tab) : "transactions";
  const query = useAdminUser(id);
  const u = query.data;

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-8 sm:px-8 lg:px-11">
      <PageHeader
        title="Users"
        titleClassName="font-arimo text-[28px] text-slate-900"
        breadcrumb={
          <>
            <Link to="/admin" className="text-brand hover:underline">Dashboard</Link>
            <span aria-hidden="true"> / </span>
            <Link to="/admin/users" className="text-brand hover:underline">Manage Users</Link>
            <span aria-hidden="true"> / </span>
            <span>{u?.name ?? "User"}</span>
          </>
        }
      />

      {query.isError ? (
        <div role="alert" className="mt-6 rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-900">We couldn&rsquo;t find this user.</p>
          <div className="mt-4 flex justify-center gap-4 text-sm">
            <button type="button" onClick={() => void query.refetch()} className="font-medium text-brand hover:underline">Try again</button>
            <Link to="/admin/users" className="font-medium text-slate-700 hover:underline">Back to users</Link>
          </div>
        </div>
      ) : (
        <>
          <section aria-label="User summary" className="mt-6 flex items-center gap-5 rounded-3xl bg-slate-50 p-6 sm:p-8">
            {u?.imageUrl ? (
              <img src={u.imageUrl} alt="" className="size-20 rounded-full object-cover ring-4 ring-white" />
            ) : (
              <span className="grid size-20 shrink-0 place-items-center rounded-full bg-brand/15 text-2xl font-semibold uppercase text-brand ring-4 ring-white">{u?.name.charAt(0) ?? ""}</span>
            )}
            <div className="min-w-0">
              {query.isPending ? (
                <Skeleton className="h-8 w-56" />
              ) : (
                <>
                  <h2 className="flex flex-wrap items-center gap-3 text-3xl font-medium tracking-tight text-slate-900">
                    {u?.name}
                    <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", u?.verified ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600")}>
                      {u?.verified ? "Verified" : "Unverified"}
                    </span>
                  </h2>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-4 text-sm text-slate-900">
                    <span className="break-all">{u?.email}</span>
                    {u?.country && <span className="text-xs text-slate-600">Country: {u.country}</span>}
                    {u?.joinedAt && <span className="text-xs text-slate-600">Joined: {u.joinedAt.slice(0, 10)}</span>}
                  </p>
                </>
              )}
            </div>
          </section>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat title="Active Wallet" value={u?.activeWallets} note={`Cumulative balance: ${formatNairaPlain(u?.cumulativeBalance ?? 0)}`} loading={query.isPending} />
            <Stat title="Saved Beneficiaries" value={u?.beneficiaries} note={`Across ${u?.beneficiaryCategories ?? 0} categories`} loading={query.isPending} />
            <Stat title="Active Split Rule" value={u?.activeRules} loading={query.isPending} />
            <Stat title="Expected Salary Date" value={u?.payday ? `${formatOrdinal(u.payday)} of month` : "-"} loading={query.isPending} />
          </div>

          <div role="tablist" aria-label="User details" className="mt-6 inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                role="tab"
                id={`tab-${t.value}`}
                aria-selected={tab === t.value}
                aria-controls="user-tabpanel"
                onClick={() => setParams({ tab: t.value }, { replace: true })}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand",
                  tab === t.value ? "bg-slate-200/80 font-medium text-slate-900" : "text-slate-500 hover:text-slate-900"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div id="user-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-4 rounded-[28px] border border-slate-200 bg-white/70 p-3 sm:p-4">
            {tab === "transactions" && <TransactionsTab userId={id} />}
            {tab === "split" && <SplitTab userId={id} />}
            {tab === "wallets" && <WalletsTab userId={id} />}
            {tab === "beneficiaries" && <BeneficiariesTab userId={id} />}
            {tab === "profile" && <ProfileTab userId={id} />}
          </div>
        </>
      )}
    </main>
  );
}