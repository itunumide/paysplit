import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="relative">
      <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        aria-label={label}
        className="h-11 w-44 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
      />
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[10px] px-3.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand",
            value === o.value ? "bg-slate-100 font-medium text-slate-900" : "text-slate-600 hover:text-slate-900"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function TableCard({ title, tools, children, footer }: { title: string; tools?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-3xl border border-slate-200 bg-slate-50 p-2">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 className="text-lg text-slate-800">{title}</h2>
        {tools && <div className="flex flex-wrap items-center gap-3">{tools}</div>}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">{footer}</div>}
    </section>
  );
}