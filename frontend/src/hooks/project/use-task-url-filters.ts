import { useCallback, useEffect, useState } from "react"

import { useSearchParams } from "react-router-dom"

const ALL_FILTER_VALUE = "all"

/**
 * Custom Hook to handle task filters with two-way URL query parameters synchronization.
 * Updates browser URL when filters change and initializes filters from URL query parameters.
 */
export function useTaskUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [issueSearch, setIssueSearchState] = useState(() => searchParams.get("search") || "")
  const [trackerFilter, setTrackerFilterState] = useState(
    () => searchParams.get("tracker") || ALL_FILTER_VALUE,
  )
  const [statusFilter, setStatusFilterState] = useState(
    () => searchParams.get("statusId") || ALL_FILTER_VALUE,
  )
  const [priorityFilter, setPriorityFilterState] = useState(
    () => searchParams.get("priority") || ALL_FILTER_VALUE,
  )
  const [assigneeFilter, setAssigneeFilterState] = useState(
    () => searchParams.get("assigneeId") || ALL_FILTER_VALUE,
  )
  const [createdByIdFilter, setCreatedByIdFilterState] = useState(
    () => searchParams.get("createdById") || ALL_FILTER_VALUE,
  )
  const [currentPage, setCurrentPageState] = useState(() => Number(searchParams.get("page")) || 1)
  const [pageSize, setPageSizeState] = useState(() => Number(searchParams.get("limit")) || 25)

  const updateUrlParams = useCallback(
    (paramsObj: Record<string, string | number | null | undefined>) => {
      setSearchParams(
        (prevParams) => {
          const newParams = new URLSearchParams(prevParams)
          Object.entries(paramsObj).forEach(([key, val]) => {
            if (
              val === null ||
              val === undefined ||
              val === "" ||
              val === ALL_FILTER_VALUE ||
              (key === "page" && Number(val) === 1) ||
              (key === "limit" && Number(val) === 25)
            ) {
              newParams.delete(key)
            } else {
              newParams.set(key, String(val))
            }
          })
          return newParams
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  useEffect(() => {
    setIssueSearchState(searchParams.get("search") || "")
    setTrackerFilterState(searchParams.get("tracker") || ALL_FILTER_VALUE)
    setStatusFilterState(searchParams.get("statusId") || ALL_FILTER_VALUE)
    setPriorityFilterState(searchParams.get("priority") || ALL_FILTER_VALUE)
    setAssigneeFilterState(searchParams.get("assigneeId") || ALL_FILTER_VALUE)
    setCreatedByIdFilterState(searchParams.get("createdById") || ALL_FILTER_VALUE)
    setCurrentPageState(Number(searchParams.get("page")) || 1)
    setPageSizeState(Number(searchParams.get("limit")) || 25)
  }, [searchParams])

  const setIssueSearch = useCallback(
    (val: string) => {
      setIssueSearchState(val)
      updateUrlParams({ search: val, page: 1 })
    },
    [updateUrlParams],
  )

  const setTrackerFilter = useCallback(
    (val: string) => {
      setTrackerFilterState(val)
      updateUrlParams({ tracker: val, page: 1 })
    },
    [updateUrlParams],
  )

  const setStatusFilter = useCallback(
    (val: string) => {
      setStatusFilterState(val)
      updateUrlParams({ statusId: val, page: 1 })
    },
    [updateUrlParams],
  )

  const setPriorityFilter = useCallback(
    (val: string) => {
      setPriorityFilterState(val)
      updateUrlParams({ priority: val, page: 1 })
    },
    [updateUrlParams],
  )

  const setAssigneeFilter = useCallback(
    (val: string) => {
      setAssigneeFilterState(val)
      updateUrlParams({ assigneeId: val, page: 1 })
    },
    [updateUrlParams],
  )

  const setCreatedByIdFilter = useCallback(
    (val: string) => {
      setCreatedByIdFilterState(val)
      updateUrlParams({ createdById: val, page: 1 })
    },
    [updateUrlParams],
  )

  const setCurrentPage = useCallback(
    (val: number | ((prev: number) => number)) => {
      const next = typeof val === "function" ? val(currentPage) : val
      setCurrentPageState(next)
      updateUrlParams({ page: next })
    },
    [currentPage, updateUrlParams],
  )

  const setPageSize = useCallback(
    (val: number) => {
      setPageSizeState(val)
      setCurrentPageState(1)
      updateUrlParams({ limit: val, page: 1 })
    },
    [updateUrlParams],
  )

  return {
    issueSearch,
    setIssueSearch,
    trackerFilter,
    setTrackerFilter,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    assigneeFilter,
    setAssigneeFilter,
    createdByIdFilter,
    setCreatedByIdFilter,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    setStatusFilterState,
    setTrackerFilterState,
    setPriorityFilterState,
    setAssigneeFilterState,
    setCreatedByIdFilterState,
  }
}
