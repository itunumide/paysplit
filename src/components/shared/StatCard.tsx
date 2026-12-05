import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/shared/Skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: ReactNode;
  note?: ReactNode;
  loading?: boolean;
  /** When provided the card becomes a clickable button (e.g. to apply a filter). */
  onClick?: () => void;
  className?: string;
}

/**
 * A single summary statistic. Renders as a button when `onClick` is set,
 * otherwise a static card. Shows a skeleton while `loading`.
 */
export function StatCard({ title, value, note, loading, onClick, className }: StatCardProps) {
  const inner = (
    <>
      <span className="flex items-center justify-between text-[15px] text-slate-700">
        {title} <ChevronRight size={18} aria-hidden="true" />
      </span>
      {loading ? (
        <Skeleton className="mt-7 h-9 w-24" />
      ) : (
        <span className="mt-7 block text-4xl font-semibold tracking-tight text-slate-900">{value}</span>
      )}
      {note != null && <span className="mt-2 block text-xs text-slate-500">{note}</span>}
    </>
  );

  const base = "rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50 to-white p-5 text-left";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(base, "transition-colors hover:border-sky-200 focus-visible:outline-2 focus-visible:outline-brand", className)}
      >
        {inner}
      </button>
    );
  }

  return <div className={cn(base, className)}>{inner}</div>;
}