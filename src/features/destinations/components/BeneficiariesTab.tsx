import { Eye, SquarePen, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteBeneficiary } from "@/api/endpoints/destinations";
import type { BeneficiaryItem } from "@/api/endpoints/destinations";
import { invalidateDestinations, useBeneficiaries } from "@/api/hooks/destinations";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { BeneficiaryFormModal } from "./BeneficiaryFormModal";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { SearchBox, Segmented, TableCard } from "./Toolbar";
import { useListPage } from "../hooks/useListPage";
import { getErrorMessage } from "@/lib/errors";
import { formatMonthDay } from "@/lib/format";
import { useState } from "react";

const LIMIT = 10;
const iconBtn = "grid size-8 place-items-center rounded-lg hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand";

export function BeneficiariesTab({ onAdd }: { onAdd: () => void }) {
  const queryClient = useQueryClient();
  const { search, debounced, filter: status, page, limit, setPage, handleSearchChange, handleFilterChange } = useListPage({
    defaultFilter: "all" as "all" | "active" | "paused",
    limit: LIMIT,
  });
  const [editing, setEditing] = useState<BeneficiaryItem | null>(null);
  const [toDelete, setToDelete] = useState<BeneficiaryItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { data, isPending, isError, isFetching, refetch } = useBeneficiaries({ page, limit, status, search: debounced });
  const items = data?.items ?? [];

  const remove = useMutation({
    mutationFn: (id: string) => deleteBeneficiary(id),
    onSuccess: () => {
      invalidateDestinations(queryClient);
      setToDelete(null);
    },
    onError: (err) => setDeleteError(getErrorMessage(err)),
  });

  const filtered = debounced || status !== "all";

  return (
    <>
      <TableCard
        title="All Beneficiary"
        tools={
          <>
            <SearchBox value={search} onChange={handleSearchChange} label="Search beneficiaries by name, bank or last digits" />
            <Segmented
              label="Filter by status"
              value={status}
              onChange={handleFilterChange}
              options={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, { value: "paused", label: "Paused" }]}
            />
          </>
        }
        footer={
          <>
            <p className="text-xs text-slate-500" aria-live="polite">
              {items.length > 0 ? `Showing ${items.length} of ${(data?.total ?? items.length).toLocaleString()} entries` : ""}
            </p>
            <Pagination page={page} pages={data?.pages ?? 1} onChange={setPage} />
          </>
        }
      >
        <table className={`w-full min-w-[760px] text-left text-sm transition-opacity ${isFetching && !isPending ? "opacity-70" : ""}`}>
          <thead className="text-xs text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-4 font-normal">Recipient / Entity</th>
              <th scope="col" className="px-3 py-4 font-normal">Bank Name</th>
              <th scope="col" className="px-3 py-4 font-normal">Account Number</th>
              <th scope="col" className="px-3 py-4 font-normal">Category</th>
              <th scope="col" className="px-3 py-4 font-normal">Next split</th>
              <th scope="col" className="px-5 py-4 text-right font-normal">Action</th>
            </tr>
          </thead>
          <tbody>
            {isPending && Array.from({ length: 4 }, (_, i) => (
              <tr key={i} className="border-t border-slate-100"><td colSpan={6} className="px-5 py-3.5"><Skeleton className="h-6 w-full" /></td></tr>
            ))}
            {!isPending && isError && (
              <tr><td colSpan={6} role="alert" className="px-5 py-12 text-center text-sm text-red-600">
                Couldn&rsquo;t load beneficiaries. <button type="button" onClick={() => void refetch()} className="underline">Retry</button>
              </td></tr>
            )}
            {!isPending && !isError && items.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center">
                <p className="font-semibold text-slate-900">{filtered ? "No matching beneficiaries" : "No beneficiary yet"}</p>
                <p className="mx-auto mt-1 max-w-xs text-xs text-slate-500">
                  {filtered ? "Try a different search or filter." : "Save the people you send money to, then split part of your salary to them automatically."}
                </p>
                {!filtered && (
                  <button type="button" onClick={onAdd} className="mt-4 h-10 rounded-xl bg-brand px-5 text-sm font-medium text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                    Add beneficiary
                  </button>
                )}
              </td></tr>
            )}
            {items.map((b) => (
              <tr key={b.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-800">
                  {b.name}
                  {b.status === "paused" && <span className="ml-2 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">Paused</span>}
                </td>
                <td className="px-3 py-3.5 text-slate-800">{b.bankName}</td>
                <td className="px-3 py-3.5 text-slate-800">{b.accountMasked}</td>
                <td className="px-3 py-3.5">
                  {b.category && <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700">{b.category}</span>}
                </td>
                <td className="px-3 py-3.5 font-medium text-slate-900">{b.nextSplit ? formatMonthDay(b.nextSplit) : "-"}</td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1">
                    <Link to={`/app/destinations/beneficiaries/${b.id}`} aria-label={`View ${b.name}`} className={`${iconBtn} text-slate-700`}>
                      <Eye size={17} aria-hidden="true" />
                    </Link>
                    <button type="button" onClick={() => setEditing(b)} aria-label={`Edit ${b.name}`} className={`${iconBtn} text-slate-700`}>
                      <SquarePen size={17} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => { setDeleteError(null); setToDelete(b); }} aria-label={`Delete ${b.name}`} className={`${iconBtn} text-red-500`}>
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {editing && <BeneficiaryFormModal beneficiary={editing} onClose={() => setEditing(null)} />}
      {toDelete && (
        <ConfirmDeleteModal
          title={`Delete ${toDelete.name}?`}
          message="This also deletes its split rule. Past transactions stay in your history."
          busy={remove.isPending}
          error={deleteError}
          onConfirm={() => remove.mutate(toDelete.id)}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}