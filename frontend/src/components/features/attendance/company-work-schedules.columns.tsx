import type { IDataTableColumn } from "@/components/common"
import { getDayOfWeekFullLabel } from "@/config/entities/attendance.config"
import { getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { minutesToTime } from "@/lib/utils"
import type { IHoliday, IPlannedWeekDay } from "@/types/attendance.types"
import type { IEmployee } from "@/types/employee.types"
import type { IWeekDay } from "@/utils/attendance/get-week-dates"
import { pickHolidayForEmployee } from "@/utils/attendance/pick-holiday-for-employee.util"

import { useMemo } from "react"

/** Inputs required to construct the weekly company work-schedules table columns. */
export interface IUseCompanyWorkSchedulesColumnsOptions {
  weekDates: IWeekDay[]
  schedulesMap: Map<string, IPlannedWeekDay[]>
  holidaysByDate: Map<string, IHoliday[]>
}

/**
 * Memoizes the sticky employee column and 7 daily shift/holiday columns for `CompanyWorkSchedulesView`.
 *
 * @param options - Week dates, per-employee planned days map, and date-indexed holiday map.
 * @returns DataTable column definitions.
 */
export function useCompanyWorkSchedulesColumns({
  weekDates,
  schedulesMap,
  holidaysByDate,
}: IUseCompanyWorkSchedulesColumnsOptions): IDataTableColumn<IEmployee>[] {
  const { t, locale } = useLocale()

  return useMemo(() => {
    void locale
    const employeeColumn: IDataTableColumn<IEmployee> = {
      id: "employee",
      header: t("attendance:scannerCalendar.companySchedules.employeeColumn"),
      width: getTableColWidthPx("EMPLOYEE"),
      minWidth: "220px",
      sticky: true,
      cell: (employee) => (
        <div className="flex flex-col min-w-0 pr-2">
          <span className={TYPOGRAPHY.CELL_PRIMARY} title={employee.fullName}>
            {employee.fullName}
          </span>
          <span className={TYPOGRAPHY.CELL_SECONDARY} title={employee.email}>
            {employee.email}
          </span>
        </div>
      ),
    }

    const dayColumns: IDataTableColumn<IEmployee>[] = weekDates.map((weekDay) => ({
      id: weekDay.dateKey,
      header: (
        <div className="flex flex-col items-center justify-center text-center">
          <span className={TYPOGRAPHY.TABLE_HEADER}>
            {getDayOfWeekFullLabel(weekDay.dayOfWeek)}
          </span>
          <span className="text-[11px] font-semibold text-primary">{weekDay.shortDate}</span>
        </div>
      ),
      width: getTableColWidthPx("TYPE"),
      minWidth: "140px",
      align: "center",
      cell: (employee) => {
        const employeeScheduleList = schedulesMap.get(employee.id) ?? []
        const daySchedule = employeeScheduleList.find((s) => s.date === weekDay.dateKey)
        const shifts = daySchedule?.shifts ?? []
        const dateHolidays = holidaysByDate.get(weekDay.dateKey)
        const employeeHoliday = pickHolidayForEmployee(dateHolidays, employee)

        if (employeeHoliday) {
          return (
            <div className="flex flex-col items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/10 px-2 py-1.5 text-center">
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 truncate max-w-full">
                {employeeHoliday.name}
              </span>
              <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80">
                {t("attendance:scannerCalendar.companySchedules.holidayBadge")}
              </span>
            </div>
          )
        }

        if (shifts.length > 0) {
          return (
            <div className="flex flex-col gap-1">
              {shifts.map((entry) => (
                <div
                  key={entry.shiftId}
                  className="flex flex-col items-center justify-center rounded-lg border border-primary/20 bg-primary/5 px-2 py-1.5 text-center"
                >
                  <span
                    className="text-xs font-semibold text-primary truncate max-w-full"
                    title={entry.shift.name}
                  >
                    {entry.shift.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">
                    {minutesToTime(entry.shift.startTime)} - {minutesToTime(entry.shift.endTime)}
                  </span>
                </div>
              ))}
            </div>
          )
        }

        return <span className="text-sm text-muted-foreground/40 font-mono">—</span>
      },
    }))

    return [employeeColumn, ...dayColumns]
  }, [weekDates, schedulesMap, holidaysByDate, t, locale])
}
