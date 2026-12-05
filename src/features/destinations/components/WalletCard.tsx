import { Activity, Briefcase, Building2, GraduationCap, PiggyBank, Plane, Receipt, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { WalletFull } from "@/api/endpoints/destinations";
import { GoalBar } from "./GoalBar";
import { accentOf, categoryIconName } from "@/features/destinations/utils/wallet-theme";
import { formatNaira, formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Props {
  w: WalletFull;
  /** Read-only mode hides the "View wallet" link (e.g. when an admin views another user's wallet). */
  readOnly?: boolean;
}

const ICON_COMPONENTS = {
  plane: Plane,
  activity: Activity,
  piggyBank: PiggyBank,
  briefcase: Briefcase,
  building2: Building2,
  receipt: Receipt,
  graduationCap: GraduationCap,
  wallet: Wallet,
} as const;

export function WalletCard({ w, readOnly }: Props) {
  const theme = accentOf(w.accentColor);
  const iconName = categoryIconName(w.categorySlug || w.categoryName);
  const Icon = ICON_COMPONENTS[iconName];
  return (
    <article className={cn("rounded-3xl border border-white bg-gradient-to-b p-6 shadow-sm", theme.card)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn("grid size-14 shrink-0 place-items-center rounded-xl text-white", theme.tile)}>
            <Icon size={28} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-900">{w.name}</h3>
            <p className="truncate text-xs text-slate-500">{w.categoryName}</p>
          </div>
        </div>
        <p className="shrink-0 text-3xl font-medium tracking-tight text-slate-900">{formatNaira(w.balance)}</p>
      </div>

      <div className="mt-7">
        {w.target ? (
          <>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-slate-600">Target: {formatNaira(w.target)}</span>
              <span className="font-semibold text-slate-900">{w.percent}%</span>
            </div>
            <GoalBar percent={w.percent} />
          </>
        ) : (
          <p className="text-xs text-slate-500">No target set</p>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-dashed border-slate-300/70 pt-4 text-xs">
        <span className="text-slate-500">Created: {w.createdAt ? formatDay(w.createdAt) : "-"}</span>
        {!readOnly && (
          <Link to={`/app/destinations/wallets/${w.id}`} className="flex items-center gap-1 font-medium text-slate-900 hover:underline focus-visible:outline-2 focus-visible:outline-brand">
            View wallet <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}