import { Link } from "react-router-dom";
import { ChevronRight, Wallet } from "lucide-react";
import { useWallets } from "@/api/hooks/dashboard";
import { EmptyState } from "@/components/shared/EmptyState";
import { DashboardError } from "@/components/dashboard/DashboardError";
import { formatNaira } from "@/lib/format";

// Full class names so Tailwind can see them
const ACCENTS: Record<string, { card: string; icon: string }> = {
  green: { card: "bg-green-50", icon: "bg-green-600" },
  orange: { card: "bg-orange-50", icon: "bg-orange-500" },
  purple: { card: "bg-purple-50", icon: "bg-purple-500" },
  blue: { card: "bg-sky-50", icon: "bg-sky-500" },
  red: { card: "bg-red-50", icon: "bg-red-500" },
  yellow: { card: "bg-yellow-50", icon: "bg-yellow-500" },
  teal: { card: "bg-teal-50", icon: "bg-teal-500" },
  pink: { card: "bg-pink-50", icon: "bg-pink-500" },
};

export function WalletsCard() {
  const { data, isPending, isError, refetch } = useWallets();
  const wallets = (data ?? []).slice(0, 3);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-2">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 id="wallets-title" className="text-[15px] text-slate-700">
          Wallets
        </h2>
        <Link to="/app/destinations" aria-label="View all wallets" className="text-slate-600 hover:text-slate-900">
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-3">
        {isPending && <div className="h-40"><div className="h-full w-full animate-pulse rounded-md bg-slate-200/70" /></div>}
        {isError && (
          <DashboardError message="Couldn't load wallets." onRetry={() => void refetch()} className="py-8 text-center" />
        )}
        {!isPending && !isError && wallets.length === 0 && (
          <EmptyState
            title="No wallet yet"
            description="You have no wallet to display yet. Create a wallet"
            action={
              <Link
                to="/app/destinations?new=wallet"
                className="mt-3 inline-flex rounded-lg bg-brand px-4 py-1.5 text-xs font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Create Wallet
              </Link>
            }
          />
        )}
        {wallets.length > 0 && (
          <ul className="space-y-2">
            {wallets.map((w) => {
              const accent = ACCENTS[w.accentColor] ?? ACCENTS.blue;
              return (
                <li key={w.id}>
                  <Link
                    to={`/app/destinations/wallets/${w.id}`}
                    className={`flex items-center justify-between gap-3 rounded-xl p-3 focus-visible:outline-2 focus-visible:outline-brand ${accent.card}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`grid size-9 shrink-0 place-items-center rounded-lg text-white ${accent.icon}`}>
                        <Wallet size={18} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-900">{w.name}</span>
                        <span className="block truncate text-xs text-slate-500">{w.category}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-slate-900">{formatNaira(w.balance)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
