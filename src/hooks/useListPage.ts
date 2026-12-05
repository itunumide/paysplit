import { useState } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

interface UseListPageOptions<TFilter extends string = string> {
  defaultFilter?: TFilter;
  defaultSearch?: string;
  defaultPage?: number;
  limit?: number;
}

/**
 * Shared state for a paged, searchable, filterable list (search box + segmented
 * filter + pagination). Resets to page 1 whenever the search or filter changes.
 */
export function useListPage<TFilter extends string = string>({
  defaultFilter = "all" as TFilter,
  defaultSearch = "",
  defaultPage = 1,
  limit = 10,
}: UseListPageOptions<TFilter> = {}) {
  const [search, setSearch] = useState(defaultSearch);
  const debounced = useDebouncedValue(search);
  const [filter, setFilter] = useState<TFilter>(defaultFilter);
  const [page, setPage] = useState(defaultPage);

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
    handleSearchChange,
    handleFilterChange,
  };
}