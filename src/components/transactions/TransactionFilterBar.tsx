import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransactionFilterBarProps {
  tabs: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
}

/** Reusable search + type-filter bar. Presentational: the owner handles debouncing and URL sync. */
export function TransactionFilterBar({ tabs, value, onChange, search, onSearchChange }: TransactionFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search by reference, destination or category"
            className="h-11 w-44 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
          />
        </div>
        <div role="group" aria-label="Filter by type" className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={value === t.value}
              onClick={() => onChange(t.value)}
              className={cn(
                "rounded-[10px] px-3.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand",
                value === t.value ? "bg-slate-100 font-medium text-slate-900" : "text-slate-600 hover:text-slate-900"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
