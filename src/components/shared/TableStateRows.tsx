import { Skeleton } from "@/components/shared/Skeleton";

interface TableStateRowsProps {
  colSpan: number;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  /** Show the empty-state row (only when not loading and not errored). */
  empty: boolean;
  emptyTitle: string;
  emptyText: string;
  /** Noun used in the error message, e.g. "users", "rules". */
  errorLabel?: string;
  skeletonRows?: number;
}

/**
 * The loading / error / empty `<tr>` blocks repeated inside every admin table.
 * Returns `null` when the table has rows to show.
 */
export function TableStateRows({
  colSpan,
  loading,
  error,
  onRetry,
  empty,
  emptyTitle,
  emptyText,
  errorLabel = "records",
  skeletonRows = 3,
}: TableStateRowsProps) {
  if (loading) {
    return (
      <>
        {Array.from({ length: skeletonRows }, (_, i) => (
          <tr key={i} className="border-t border-slate-100">
            <td colSpan={colSpan} className="px-5 py-3.5">
              <Skeleton className="h-6 w-full" />
            </td>
          </tr>
        ))}
      </>
    );
  }

  if (error) {
    return (
      <tr>
        <td colSpan={colSpan} role="alert" className="px-5 py-12 text-center text-sm text-red-600">
          Couldn&rsquo;t load {errorLabel}.{" "}
          <button type="button" onClick={onRetry} className="underline">
            Retry
          </button>
        </td>
      </tr>
    );
  }

  if (empty) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-5 py-12 text-center">
          <p className="font-semibold text-slate-900">{emptyTitle}</p>
          <p className="mt-1 text-xs text-slate-500">{emptyText}</p>
        </td>
      </tr>
    );
  }

  return null;
}