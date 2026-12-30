import { ATTENDANCE_QUERY_KEYS } from "@/config/entities/attendance.config"
import { useAttendanceRecords } from "@/hooks/attendance/use-attendance"
import { useEmployee } from "@/hooks/employees/queries/use-employee-query"
import { useProfile } from "@/hooks/use-profile"
import { holidaysApi, schedulesApi } from "@/lib/api/attendance.api"
import { useAuthStore } from "@/store/auth-store"
import { countScheduledShiftsInMonth } from "@/utils/attendance/count-scheduled-shifts-in-month"
import { getMonthRange } from "@/utils/attendance/get-month-range"
import {
  doesHolidayApplyToEmployee,
  groupHolidaysByDate,
} from "@/utils/attendance/pick-holiday-for-employee.util"

import { useCallback, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

/** Options specifying target employee and optional externally controlled month/year. */
export interface IUseAttendanceSummaryContentOptions {
  employeeId?: string
  year?: number
  month?: number
}

/**
 * Fetches monthly attendance records, employee schedules, and scoped holidays to compute
 * KPI aggregates for `AttendanceSummaryContent`.
 *
 * @param options - Optional employee ID override and external year/month controls.
 * @returns Month navigation controls, loading state, and aggregated monthly KPI counts/durations.
 */
export function useAttendanceSummaryContent({
  employeeId,
  year: propYear,
  month: propMonth,
}: IUseAttendanceSummaryContentOptions) {
  const [internalPeriod, setInternalPeriod] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })

  const year = propYear ?? internalPeriod.year
  const month = propMonth ?? internalPeriod.month
  const isExternalControl = propYear !== undefined && propMonth !== undefined

  const { startDate, endDate } = getMonthRange(year, month)
  const { data: profile } = useProfile()
  const { data: selectedEmployee } = useEmployee(employeeId ?? "")
  const user = useAuthStore((state) => state.user)

  const { data: records, isLoading: isRecordsLoading } = useAttendanceRecords({
    startDate,
    endDate,
    ...(employeeId ? { employeeId } : { personalOnly: true }),
  })
  const { data: schedule, isLoading: isScheduleLoading } = useQuery({
    queryKey: employeeId
      ? ATTENDANCE_QUERY_KEYS.EMPLOYEE_SCHEDULE(employeeId, startDate)
      : ATTENDANCE_QUERY_KEYS.MY_SCHEDULE(startDate),
    queryFn: () =>
      employeeId
        ? schedulesApi.getByEmployee(employeeId, startDate)
        : schedulesApi.getMy(startDate),
    enabled: employeeId ? Boolean(employeeId) : true,
  })
  const { data: holidays, isLoading: isHolidaysLoading } = useQuery({
    queryKey: ATTENDANCE_QUERY_KEYS.HOLIDAYS_RANGE(startDate, endDate),
    queryFn: () => holidaysApi.getAll({ startDate, endDate }),
  })

  const metrics = useMemo(() => {
    const totalWorkMinutes = records?.reduce((sum, record) => sum + record.totalWorkMinutes, 0) ?? 0
    const lateCount = records?.filter((record) => record.status === "LATE").length ?? 0
    const absentCount = records?.filter((record) => record.status === "ABSENT").length ?? 0
    const onTimeCount = records?.filter((record) => record.status === "ON_TIME").length ?? 0
    const overtimeCount = records?.filter((record) => record.overtimeMinutes > 0).length ?? 0
    const earlyLeaveCount = records?.filter((record) => record.earlyLeaveMinutes > 0).length ?? 0
    const workedShiftCount =
      records?.filter((record) => record.checkInAt && record.checkOutAt).length ?? 0
    const targetEmployeeId = employeeId ?? user?.id ?? ""
    const holidaysByDate = new Map(
      [...groupHolidaysByDate(holidays ?? []).entries()].flatMap(([dateKey, list]) => {
        const applicable = list.filter((holiday) =>
          doesHolidayApplyToEmployee(holiday, {
            id: targetEmployeeId,
            // Scoped holidays must use the viewed employee's position, not only their ID.
            positionId: employeeId ? selectedEmployee?.positionId : profile?.positionId,
          }),
        )
        return applicable[0] ? [[dateKey, applicable[0]] as const] : []
      }),
    )
    const scheduledShiftCount = countScheduledShiftsInMonth(schedule, year, month, holidaysByDate)
    const completionRate =
      scheduledShiftCount > 0 ? Math.round((workedShiftCount / scheduledShiftCount) * 100) : 0
    const averageWorkMinutes =
      workedShiftCount > 0 ? Math.round(totalWorkMinutes / workedShiftCount) : 0

    return {
      totalWorkMinutes,
      lateCount,
      absentCount,
      onTimeCount,
      overtimeCount,
      earlyLeaveCount,
      workedShiftCount,
      scheduledShiftCount,
      completionRate,
      averageWorkMinutes,
    }
  }, [
    employeeId,
    holidays,
    month,
    profile?.positionId,
    records,
    schedule,
    selectedEmployee?.positionId,
    user?.id,
    year,
  ])

  const isLoading = isRecordsLoading || isScheduleLoading || isHolidaysLoading

  const goToPrev = useCallback(() => {
    setInternalPeriod((current) =>
      current.month === 0
        ? { year: current.year - 1, month: 11 }
        : { year: current.year, month: current.month - 1 },
    )
  }, [])

  const goToNext = useCallback(() => {
    setInternalPeriod((current) =>
      current.month === 11
        ? { year: current.year + 1, month: 0 }
        : { year: current.year, month: current.month + 1 },
    )
  }, [])

  return {
    internalYear: internalPeriod.year,
    internalMonth: internalPeriod.month,
    isExternalControl,
    isLoading,
    goToPrev,
    goToNext,
    ...metrics,
  }
}
