import { ArrowDownLeft, ArrowUpRight, ChevronRight, Download } from "lucide-react";
import type { TransactionItem, TxKind } from "@/api/endpoints/transactions";
import { Skeleton } from "@/components/shared/Skeleton";
import { StatusPill } from "@/components/shared/StatusPill";
import { formatNaira, formatTableDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const KIND = {
  salary: { icon: ArrowDownLeft, wrap: "bg-green-50 text-green-600", amount: "text-green-600" },
  wallet: { icon: ArrowUpRight, wrap: "bg-sky-50 text-brand", amount: "text-brand" },
  beneficiary: { icon: ArrowUpRight, wrap: "bg-red-50 text-red-500", amount: "text-red-500" },
} as const;

interface Props {
  items: TransactionItem[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  onOpen: (id: string) => void;
  emptyTitle: string;
  emptyText: string;
  forceKind?: TxKind;
  rowIcon?: "chevron" | "download";
  fetching?: boolean;
}

export function TransactionTable({
  items,
  loading,
  error,
  onRetry,
  onOpen,
  emptyTitle,
  emptyText,
  forceKind,
  rowIcon = "chevron",
  fetching,
}: Props) {
  const RowIcon = rowIcon === "download" ? Download : ChevronRight;
  return (
    <table className={cn("w-full min-w-[820px] text-left text-sm transition-opacity", fetching && !loading && "opacity-70")}>
      <thead className="text-xs text-slate-500">
        <tr>
          <th scope="col" className="px-5 py-4 font-normal">Reference</th>
          <th scope="col" className="px-3 py-4 font-normal">Destination</th>
          <th scope="col" className="px-3 py-4 font-normal">Category</th>
          <th scope="col" className="px-3 py-4 font-normal">Date</th>
          <th scope="col" className="px-3 py-4 font-normal">Status</th>
          <th scope="col" className="px-3 py-4 font-normal">Amount</th>
          <th scope="col" className="w-12 px-3 py-4"><span className="sr-only">Details</span></th>
        </tr>
      </thead>
      <tbody>
        {loading &&
          Array.from({ length: 4 }, (_, i) => (
            <tr key={i} className="border-t border-slate-100">
              <td colSpan={7} className="px-5 py-3.5"><Skeleton className="h-6 w-full" /></td>
            </tr>
          ))}
        {!loading && error && (
          <tr>
            <td colSpan={7} role="alert" className="px-5 py-12 text-center text-sm text-red-600">
              Couldn&rsquo;t load transactions.{" "}
              <button type="button" onClick={onRetry} className="underline">Retry</button>
            </td>
          </tr>
        )}
        {!loading && !error && items.length === 0 && (
          <tr>
            <td colSpan={7} className="px-5 py-12 text-center">
              <p className="font-semibold text-slate-900">{emptyTitle}</p>
              <p className="mt-1 text-xs text-slate-500">{emptyText}</p>
            </td>
          </tr>
        )}
        {items.map((t) => {
          const k = KIND[forceKind ?? t.kind];
          const Icon = k.icon;
          return (
            <tr key={t.id} onClick={() => onOpen(t.id)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50">
              <td className="px-5 py-3.5 text-slate-800">{t.reference}</td>
              <td className="px-3 py-3.5">
                <span className="flex items-center gap-2.5 text-slate-800">
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", k.wrap)}>
                    <Icon size={13} aria-hidden="true" />
                  </span>
                  <span className="max-w-[200px] truncate">{t.name}</span>
                </span>
              </td>
              <td className="px-3 py-3.5">
                {t.category && <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700">{t.category}</span>}
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">{t.date ? formatTableDate(t.date) : "-"}</td>
              <td className="px-3 py-3.5"><StatusPill status={t.status} /></td>
              <td className={cn("whitespace-nowrap px-3 py-3.5 font-medium", k.amount)}>
                {t.signedAmount < 0 ? "-" : ""}
                {formatNaira(Math.abs(t.signedAmount))}
              </td>
              <td className="px-3 py-3.5">
                <button
                  type="button"
                  aria-label={`${rowIcon === "download" ? "View receipt for" : "View details for"} ${t.name}, ${t.reference}`}
                  className="grid size-8 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <RowIcon size={18} aria-hidden="true" />
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}