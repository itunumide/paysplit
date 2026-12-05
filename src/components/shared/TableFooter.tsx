import { Pagination } from "@/components/shared/Pagination";

interface TableFooterProps {
  shown: number;
  total: number;
  noun: string;
  page: number;
  pages: number;
  onPage: (p: number) => void;
}

/** The "Showing X of Y" caption + pagination control shared by every paged table. */
export function TableFooter({ shown, total, noun, page, pages, onPage }: TableFooterProps) {
  return (
    <>
      <p className="text-xs text-slate-500" aria-live="polite">
        {shown > 0 ? `Showing ${shown} of ${total.toLocaleString()} ${noun}` : ""}
      </p>
      <Pagination page={page} pages={pages} onChange={onPage} />
    </>
  );
}