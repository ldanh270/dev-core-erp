import { CALENDAR_WEEK_DAY_COUNT } from "@/config/rules/calendar.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { holidaysApi, schedulesApi } from "@/lib/api/attendance.api"
import type { IPlannedWeekDay } from "@/types/attendance.types"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { getWeekRangeLabel } from "@/utils/attendance/get-week-range-label"
import { getWeekStart } from "@/utils/attendance/get-week-start"
import { groupHolidaysByDate } from "@/utils/attendance/pick-holiday-for-employee.util"

import { useCallback, useMemo, useState } from "react"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

const DEFAULT_PAGE_SIZE = SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT

/**
 * Manages weekly date navigation, URL-synced employee pagination/search,
 * batched planned-week queries (1 request per page instead of N+1), and holiday lookup
 * for `CompanyWorkSchedulesView`.
 *
 * @returns Selected week state, employee rows, schedule/holiday lookup maps, and pagination handlers.
 */
export function useCompanyWorkSchedules() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedDate, setSelectedDate] = useState(() => new Date())

  const employeeSearch = searchParams.get(QUERY_PARAMS.SEARCH) || ""
  const currentPage = Math.max(1, Number(searchParams.get(QUERY_PARAMS.PAGE)) || 1)
  const pageSize = Math.max(1, Number(searchParams.get(QUERY_PARAMS.LIMIT)) || DEFAULT_PAGE_SIZE)

  const weekStart = getWeekStart(selectedDate)
  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart])
  const weekStartIso = formatDateParam(weekStart)
  const weekEndIso = weekDates[CALENDAR_WEEK_DAY_COUNT - 1].dateKey
  const weekRangeLabel = getWeekRangeLabel(weekDates)

  const handleSearch = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value.trim()) {
            next.set(QUERY_PARAMS.SEARCH, value.trim())
          } else {
            next.delete(QUERY_PARAMS.SEARCH)
          }
          next.delete(QUERY_PARAMS.PAGE)
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setCurrentPage = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (nextPage <= 1) {
          next.delete(QUERY_PARAMS.PAGE)
        } else {
          next.set(QUERY_PARAMS.PAGE, String(nextPage))
        }
        return next
      })
    },
    [setSearchParams],
  )

  const handleItemsPerPageChange = useCallback(
    (limit: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (limit === DEFAULT_PAGE_SIZE) {
          next.delete(QUERY_PARAMS.LIMIT)
        } else {
          next.set(QUERY_PARAMS.LIMIT, String(limit))
        }
        next.delete(QUERY_PARAMS.PAGE)
        return next
      })
    },
    [setSearchParams],
  )

  const {
    data: employeeData,
    isLoading: isEmployeesLoading,
    isFetching: isEmployeesFetching,
  } = useEmployees({
    page: currentPage,
    limit: pageSize,
    search: employeeSearch.trim() || undefined,
  })
  const employees = useMemo(() => employeeData?.data ?? [], [employeeData])
  const employeeIds = useMemo(() => employees.map((employee) => employee.id), [employees])

  const {
    data: plannedWeeksByEmployee,
    isLoading: isSchedulesLoading,
    isFetching: isSchedulesFetching,
  } = useQuery({
    queryKey: ["employees-planned-week", employeeIds, weekStartIso],
    queryFn: () => schedulesApi.getEmployeesPlannedWeeks(employeeIds, weekStartIso),
    enabled: employeeIds.length > 0,
    placeholderData: keepPreviousData,
  })

  const {
    data: holidays,
    isLoading: isHolidaysLoading,
    isFetching: isHolidaysFetching,
  } = useQuery({
    queryKey: ["holidays", weekStartIso, weekEndIso],
    queryFn: () => holidaysApi.getAll({ startDate: weekStartIso, endDate: weekEndIso }),
    placeholderData: keepPreviousData,
  })

  const isOverallLoading = isEmployeesLoading || isSchedulesLoading || isHolidaysLoading
  const isOverallFetching = isEmployeesFetching || isSchedulesFetching || isHolidaysFetching

  const holidaysByDate = useMemo(() => groupHolidaysByDate(holidays ?? []), [holidays])

  const schedulesMap = useMemo(() => {
    const map = new Map<string, IPlannedWeekDay[]>()
    if (!plannedWeeksByEmployee) return map
    for (const employee of employees) {
      const scheduleData = Reflect.get(plannedWeeksByEmployee, employee.id) as
        { days?: IPlannedWeekDay[] } | undefined
      if (scheduleData && Array.isArray(scheduleData.days)) {
        map.set(employee.id, scheduleData.days)
      }
    }
    return map
  }, [employees, plannedWeeksByEmployee])

  return {
    selectedDate,
    setSelectedDate,
    employeeSearch,
    handleSearch,
    currentPage,
    setCurrentPage,
    pageSize,
    handleItemsPerPageChange,
    weekRangeLabel,
    weekDates,
    employees,
    employeeData,
    schedulesMap,
    holidaysByDate,
    isOverallLoading,
    isOverallFetching,
  }
}
