import { Upload } from "lucide-react";
import { useTransaction } from "@/api/hooks/transactions";
import type { TransactionDetail } from "@/api/endpoints/transactions";
import { Modal, MODAL_TITLE_ID } from "@/components/shared/Modal";
import { Skeleton } from "@/components/shared/Skeleton";
import { StatusPill } from "@/components/shared/StatusPill";
import { downloadBlob } from "@/lib/download";
import { formatNaira, formatTimestamp } from "@/lib/format";

const KIND_LABEL = { wallet: "Wallet", beneficiary: "Beneficiary", salary: "Salary account" } as const;

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

// The API only exports full statements, so a single receipt is exported client-side.
function exportReceipt(d: TransactionDetail) {
  const rows: [string, string][] = [
    ["Reference", d.reference],
    ["Amount", formatNaira(d.amount)],
    ["Status", d.status],
    ["Recipient / Destination", d.recipient],
    ["Destination Type", KIND_LABEL[d.kind]],
    ["Timestamp", d.timestamp ? formatTimestamp(d.timestamp) : "-"],
    ["Provider reference", d.providerReference || "-"],
  ];
  const csv = rows.map(([k, v]) => `${csvCell(k)},${csvCell(v)}`).join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `receipt-${d.reference}.csv`);
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 py-3 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

export function TransactionDetailsDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: d, isPending, isError, refetch } = useTransaction(id);

  return (
    <Modal open onClose={onClose} size="xs" placement="drawer" className="w-full max-w-[467px] rounded-none rounded-bl-3xl">
      <div className="px-6 py-5 pr-16">
        <h2 id={MODAL_TITLE_ID} className="text-lg font-medium text-slate-900">
          Transaction Details
        </h2>
      </div>

      <div className="bg-slate-50 p-5">
        <div className="rounded-xl bg-white">
          {isPending && (
            <div className="space-y-3 p-6" role="status" aria-label="Loading transaction">
              <Skeleton className="mx-auto h-4 w-40" />
              <Skeleton className="mx-auto h-12 w-56" />
              <Skeleton className="mx-auto h-5 w-16" />
              <Skeleton className="h-28 w-full" />
            </div>
          )}

          {isError && (
            <div role="alert" className="p-8 text-center text-sm text-slate-600">
              <p className="font-semibold text-slate-900">We couldn&rsquo;t load this transaction.</p>
              <p className="mt-1">It may not exist, or the connection dropped.</p>
              <button type="button" onClick={() => void refetch()} className="mt-3 font-medium text-brand hover:underline">
                Try again
              </button>
            </div>
          )}

          {d && (
            <>
              <div className="flex flex-col items-center px-6 py-6 text-center">
                <p className="text-xs text-slate-700">
                  {d.kind === "salary" ? "Total Received Amount" : "Total Disbursed Amount"}
                </p>
                <p className="mt-2 text-5xl font-bold tracking-tight text-slate-900">{formatNaira(d.amount)}</p>
                <StatusPill status={d.status} className="mt-3" />
              </div>
              <dl className="divide-y divide-transparent border-t border-slate-100 px-6 py-3">
                <Row label="Recipient / Destination" value={d.recipient} />
                <Row label="Destination Type" value={KIND_LABEL[d.kind]} />
                {d.category && <Row label="Category" value={d.category} />}
                <Row label="Timestamp" value={d.timestamp ? formatTimestamp(d.timestamp) : "-"} />
                <Row label="Settlement Reference" value={`Ref: ${d.reference}`} />
                {d.providerReference && <Row label="Provider Reference" value={d.providerReference} />}
                {d.fee > 0 && <Row label="Fee" value={formatNaira(d.fee)} />}
              </dl>
            </>
          )}
        </div>
      </div>

      <div className="flex justify-end px-6 py-4">
        <button
          type="button"
          disabled={!d}
          onClick={() => d && exportReceipt(d)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload size={16} aria-hidden="true" /> Export
        </button>
      </div>
    </Modal>
  );
}
