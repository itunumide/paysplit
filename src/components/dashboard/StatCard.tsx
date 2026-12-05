import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  to: string;
  title: string;
  children: ReactNode;
  className?: string;
}

export function StatCard({ to, title, children, className }: StatCardProps) {
  return (
    <Link
      to={to}
      className={cn(
        "block rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50 to-white p-5 transition-colors hover:border-sky-200 focus-visible:outline-2 focus-visible:outline-brand",
        className,
      )}
    >
      <div className="flex items-center justify-between text-[15px] text-slate-700">
        {title}
        <ChevronRight size={18} aria-hidden="true" />
      </div>
      {children}
    </Link>
  );
}

/** A stat value that renders a skeleton while loading. */
interface StatValueProps {
  loading: boolean;
  children: ReactNode;
  meta?: ReactNode;
  className?: string;
}

export function StatValue({ loading, children, meta, className }: StatValueProps) {
  return (
    <div className={cn("mt-4 flex flex-col gap-1", className)}>
      {loading ? (
        <Skeleton className="h-9 w-36" />
      ) : (
        <>
          {children}
          {meta && <p className="mt-2 flex items-center justify-between text-xs text-slate-500">{meta}</p>}
        </>
      )}
    </div>
  );
}
