import { useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

interface UseDetailPageOptions<TFilter extends string = string> {
  defaultFilter?: TFilter;
  defaultSearch?: string;
  defaultPage?: number;
  limit?: number;
}

export function useDetailPage<TFilter extends string = string>({
  defaultFilter = "all" as TFilter,
  defaultSearch = "",
  defaultPage = 1,
  limit = 10,
}: UseDetailPageOptions<TFilter> = {}) {
  const [search, setSearch] = useState(defaultSearch);
  const debounced = useDebouncedValue(search);
  const [filter, setFilter] = useState<TFilter>(defaultFilter);
  const [page, setPage] = useState(defaultPage);
  const [txId, setTxId] = useState<string | null>(null);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleFilterChange = (value: TFilter) => {
    setFilter(value);
    setPage(1);
  };

  return {
    search,
    debounced,
    filter,
    page,
    limit,
    setPage,
    txId,
    setTxId,
    handleSearchChange,
    handleFilterChange,
  };
}