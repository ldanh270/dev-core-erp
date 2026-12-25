import type { IDataTablePaginationConfig } from "@/components/common"
import { SYSTEM_CONFIG } from "@/config/system.config"

import { useCallback, useMemo, useState } from "react"

/** Options for client-side array pagination. */
export interface IUseClientPaginationOptions {
  initialPage?: number
  initialPageSize?: number
  pageSizeOptions?: number[]
}

/** Options for server-driven pagination config assembly. */
export interface IUseServerPaginationOptions {
  currentPage: number
  pageSize: number
  totalItems: number
  totalPages: number
  onPageChange: (page: number) => void
  onItemsPerPageChange: (limit: number) => void
  pageSizeOptions?: number[]
}

/**
 * Reusable client-side pagination hook that slices an array, computes `totalPages`,
 * resets to page 1 when `pageSize` changes, and returns a ready-to-use `DataTablePage` pagination config.
 *
 * @param items - Full filtered array to paginate on the client.
 * @param options - Optional initial page, page size, and selectable page size options.
 * @returns Paginated slice, raw pagination state/setters, and `paginationConfig` for `DataTablePage`.
 */
export function useClientPagination<T>(items: T[], options: IUseClientPaginationOptions = {}) {
  const {
    initialPage = 1,
    initialPageSize = SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
    pageSizeOptions,
  } = options

  const [currentPage, setCurrentPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState<number>(initialPageSize)

  const totalItems = items.length
  const totalPages = Math.ceil(totalItems / pageSize) || 1
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages)

  const paginatedItems = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize
    return items.slice(startIndex, startIndex + pageSize)
  }, [items, safeCurrentPage, pageSize])

  const resetPage = useCallback(() => {
    setCurrentPage(1)
  }, [])

  const handleItemsPerPageChange = useCallback((limit: number) => {
    setPageSize(limit)
    setCurrentPage(1)
  }, [])

  const paginationConfig: IDataTablePaginationConfig = useMemo(
    () => ({
      currentPage: safeCurrentPage,
      totalPages,
      totalItems,
      itemsPerPage: pageSize,
      onPageChange: setCurrentPage,
      onItemsPerPageChange: handleItemsPerPageChange,
      ...(pageSizeOptions ? { pageSizeOptions } : {}),
    }),
    [safeCurrentPage, handleItemsPerPageChange, pageSize, pageSizeOptions, totalItems, totalPages],
  )

  return {
    paginatedItems,
    currentPage: safeCurrentPage,
    setCurrentPage,
    pageSize,
    setPageSize: handleItemsPerPageChange,
    totalItems,
    totalPages,
    resetPage,
    paginationConfig,
  }
}

/**
 * Reusable server-side pagination config builder for `DataTablePage`,
 * ensuring `totalPages` is always >= 1 and avoiding duplicated `pagination={{ ... }}` objects in pages.
 *
 * @param options - Server pagination state, totals, and page/limit callbacks.
 * @returns Memoized `IDataTablePaginationConfig` for `DataTablePage`.
 */
export function useServerPagination({
  currentPage,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onItemsPerPageChange,
  pageSizeOptions,
}: IUseServerPaginationOptions): IDataTablePaginationConfig {
  return useMemo(
    () => ({
      currentPage,
      totalPages: totalPages || 1,
      totalItems,
      itemsPerPage: pageSize,
      onPageChange,
      onItemsPerPageChange,
      ...(pageSizeOptions ? { pageSizeOptions } : {}),
    }),
    [
      currentPage,
      onItemsPerPageChange,
      onPageChange,
      pageSize,
      pageSizeOptions,
      totalItems,
      totalPages,
    ],
  )
}
