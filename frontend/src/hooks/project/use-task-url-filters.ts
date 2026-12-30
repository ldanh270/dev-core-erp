import { QUERY_PARAMS } from "@/config/system.config"

import { useCallback } from "react"

import { useSearchParams } from "react-router-dom"

const ALL_FILTER_VALUE = "all"
const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 25

/**
 * Synchronizes task list filters and pagination with URL search parameters as the single source of truth.
 * Omits parameters equal to their defaults to keep URLs clean and resets pagination when filters change.
 *
 * @returns Reactive URL-backed filter values and memoized URL parameter setters.
 */
export function useTaskUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const issueSearch = searchParams.get(QUERY_PARAMS.SEARCH) || ""
  const trackerFilter = searchParams.get(QUERY_PARAMS.TRACKER) || ALL_FILTER_VALUE
  const statusFilter = searchParams.get(QUERY_PARAMS.STATUS_ID) || ALL_FILTER_VALUE
  const priorityFilter = searchParams.get(QUERY_PARAMS.PRIORITY) || ALL_FILTER_VALUE
  const assigneeFilter = searchParams.get(QUERY_PARAMS.ASSIGNEE_ID) || ALL_FILTER_VALUE
  const createdByIdFilter = searchParams.get(QUERY_PARAMS.CREATED_BY_ID) || ALL_FILTER_VALUE
  const currentPage = Number(searchParams.get(QUERY_PARAMS.PAGE)) || DEFAULT_PAGE
  const pageSize = Number(searchParams.get(QUERY_PARAMS.LIMIT)) || DEFAULT_PAGE_SIZE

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
              (key === QUERY_PARAMS.PAGE && Number(val) === DEFAULT_PAGE) ||
              (key === QUERY_PARAMS.LIMIT && Number(val) === DEFAULT_PAGE_SIZE)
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

  const setIssueSearch = useCallback(
    (val: string) => {
      updateUrlParams({ [QUERY_PARAMS.SEARCH]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
    },
    [updateUrlParams],
  )

  const setTrackerFilter = useCallback(
    (val: string) => {
      updateUrlParams({ [QUERY_PARAMS.TRACKER]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
    },
    [updateUrlParams],
  )

  const setStatusFilter = useCallback(
    (val: string) => {
      updateUrlParams({ [QUERY_PARAMS.STATUS_ID]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
    },
    [updateUrlParams],
  )

  const setPriorityFilter = useCallback(
    (val: string) => {
      updateUrlParams({ [QUERY_PARAMS.PRIORITY]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
    },
    [updateUrlParams],
  )

  const setAssigneeFilter = useCallback(
    (val: string) => {
      updateUrlParams({ [QUERY_PARAMS.ASSIGNEE_ID]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
    },
    [updateUrlParams],
  )

  const setCreatedByIdFilter = useCallback(
    (val: string) => {
      updateUrlParams({ [QUERY_PARAMS.CREATED_BY_ID]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
    },
    [updateUrlParams],
  )

  const setCurrentPage = useCallback(
    (val: number | ((prev: number) => number)) => {
      const next = typeof val === "function" ? val(currentPage) : val
      updateUrlParams({ [QUERY_PARAMS.PAGE]: next })
    },
    [currentPage, updateUrlParams],
  )

  const setPageSize = useCallback(
    (val: number) => {
      updateUrlParams({ [QUERY_PARAMS.LIMIT]: val, [QUERY_PARAMS.PAGE]: DEFAULT_PAGE })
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
    setStatusFilterState: setStatusFilter,
    setTrackerFilterState: setTrackerFilter,
    setPriorityFilterState: setPriorityFilter,
    setAssigneeFilterState: setAssigneeFilter,
    setCreatedByIdFilterState: setCreatedByIdFilter,
  }
}
