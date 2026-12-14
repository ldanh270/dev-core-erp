import { CALENDAR_WEEK_DAY_COUNT } from "@/config/rules/calendar.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { holidaysApi, schedulesApi } from "@/lib/api/attendance.api"
import type { IPlannedWeekDay } from "@/types/attendance.types"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { getWeekRangeLabel } from "@/utils/attendance/get-week-range-label"
import { getWeekStart } from "@/utils/attendance/get-week-start"
import { groupHolidaysByDate } from "@/utils/attendance/pick-holiday-for-employee.util"

import { useCallback, useMemo, useState } from "react"

import { useQueries, useQuery } from "@tanstack/react-query"

const DEFAULT_PAGE_SIZE = 10

/**
 * Manages weekly date navigation, employee pagination/search, planned week queries,
 * and holiday lookup for `CompanyWorkSchedulesView`.
 *
 * @returns Selected week state, employee rows, schedule/holiday lookup maps, and pagination handlers.
 */
export function useCompanyWorkSchedules() {
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [employeeSearch, setEmployeeSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE)

  const weekStart = getWeekStart(selectedDate)
  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart])
  const weekStartIso = formatDateParam(weekStart)
  const weekEndIso = weekDates[CALENDAR_WEEK_DAY_COUNT - 1].dateKey
  const weekRangeLabel = getWeekRangeLabel(weekDates)

  const handleSearch = useCallback((value: string) => {
    setEmployeeSearch(value)
    setCurrentPage(1)
  }, [])

  const handleItemsPerPageChange = useCallback((limit: number) => {
    setPageSize(limit)
    setCurrentPage(1)
  }, [])

  const { data: employeeData, isLoading: isEmployeesLoading } = useEmployees({
    page: currentPage,
    limit: pageSize,
    search: employeeSearch.trim() || undefined,
  })
  const employees = useMemo(() => employeeData?.data ?? [], [employeeData])

  const scheduleQueries = useQueries({
    queries: employees.map((employee) => ({
      queryKey: ["employee-planned-week", employee.id, weekStartIso],
      queryFn: () => schedulesApi.getEmployeePlannedWeek(employee.id, weekStartIso),
      enabled: employees.length > 0,
    })),
  })

  const { data: holidays, isLoading: isHolidaysLoading } = useQuery({
    queryKey: ["holidays", weekStartIso, weekEndIso],
    queryFn: () => holidaysApi.getAll({ startDate: weekStartIso, endDate: weekEndIso }),
  })

  const isSchedulesLoading = scheduleQueries.some((query) => query.isLoading)
  const isOverallLoading = isEmployeesLoading || isSchedulesLoading || isHolidaysLoading

  const holidaysByDate = useMemo(() => groupHolidaysByDate(holidays ?? []), [holidays])

  const schedulesMap = useMemo(() => {
    const map = new Map<string, IPlannedWeekDay[]>()
    employees.forEach((employee, index) => {
      const scheduleData = scheduleQueries.at(index)?.data
      if (scheduleData && Array.isArray(scheduleData.days)) {
        map.set(employee.id, scheduleData.days)
      }
    })
    return map
  }, [employees, scheduleQueries])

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
  }
}
