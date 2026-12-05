import { ChevronRight } from "lucide-react";
import { formatNaira, formatTableDate } from "@/lib/format";
import { StatusPill } from "@/components/shared/StatusPill";
import { cn } from "@/lib/utils";
import type { TransactionItem, TxKind } from "@/api/endpoints/transactions";

interface TransactionKindConfig {
  icon: React.ElementType;
  wrap: string;
  amount: string;
}

interface TransactionRowProps {
  item: TransactionItem;
  kindConfig?: Partial<Record<TxKind, TransactionKindConfig>>;
  onOpen?: (id: string) => void;
  action?: (item: TransactionItem) => React.ReactNode;
  className?: string;
}

/** Reusable ledger row: reference, destination (icon + name), category, date, status, amount, action cell. */
export function TransactionRow({ item, kindConfig, onOpen, action, className }: TransactionRowProps) {
  const k = kindConfig?.[item.kind];
  const Icon = k?.icon;
  const wrap = k?.wrap ?? "bg-slate-50 text-slate-600";
  const amountClass = k?.amount ?? "text-slate-900";

  return (
    <tr
      onClick={() => onOpen?.(item.id)}
      className={cn("cursor-pointer border-t border-slate-100 hover:bg-slate-50", className)}
    >
      <td className="px-5 py-3.5 text-slate-800">{item.reference}</td>
      <td className="px-3 py-3.5">
        <span className="flex items-center gap-2.5 text-slate-800">
          {Icon && (
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", wrap)}>
              <Icon size={13} aria-hidden="true" />
            </span>
          )}
          {item.name}
        </span>
      </td>
      <td className="px-3 py-3.5">
        {item.category && (
          <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700">{item.category}</span>
        )}
      </td>
      <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">{item.date ? formatTableDate(item.date) : "-"}</td>
      <td className="px-3 py-3.5">
        <StatusPill status={item.status} />
      </td>
      <td className={cn("whitespace-nowrap px-3 py-3.5 font-medium", amountClass)}>
        {item.signedAmount < 0 ? "-" : ""}
        {formatNaira(Math.abs(item.signedAmount))}
      </td>
      <td className="px-3 py-3.5">
        {action ? action(item) : (
          <button
            type="button"
            aria-label={`View details for ${item.name}, ${item.reference}`}
            className="grid size-8 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}
      </td>
    </tr>
  );
}
