import type { IDataTableColumn } from "@/components/common"
import { AttendanceMatrixCell } from "@/components/features/attendance/AttendanceMatrixCell"
import {
  ATTENDANCE_MATRIX_VIEW,
  type IAttendanceMatrixView,
} from "@/config/entities/attendance.config"
import type { useLocale } from "@/hooks/use-locale"
import type { IAttendanceMatrixEmployee } from "@/types/attendance.types"

import { format, parseISO } from "date-fns"

function getShortWeekdayKey(dayIndex: number) {
  switch (dayIndex) {
    case 0:
      return "calendar.weekdaysShort.sun" as const
    case 1:
      return "calendar.weekdaysShort.mon" as const
    case 2:
      return "calendar.weekdaysShort.tue" as const
    case 3:
      return "calendar.weekdaysShort.wed" as const
    case 4:
      return "calendar.weekdaysShort.thu" as const
    case 5:
      return "calendar.weekdaysShort.fri" as const
    case 6:
      return "calendar.weekdaysShort.sat" as const
    default:
      return "calendar.unknownWeekday" as const
  }
}

/** Options required to build the sticky identity and per-day columns of `AttendanceMatrix`. */
export interface IAttendanceMatrixColumnsOptions {
  dates: string[]
  view: IAttendanceMatrixView
  t: ReturnType<typeof useLocale>["t"]
}

/**
 * Constructs sticky employee columns followed by one date column per day in the selected
 * week or month matrix range.
 *
 * @param options - Ordered ISO date keys, active view mode, and translation function.
 * @returns Column definitions ready for `DataTablePage`.
 */
export function getAttendanceMatrixColumns({
  dates,
  view,
  t,
}: IAttendanceMatrixColumnsOptions): IDataTableColumn<IAttendanceMatrixEmployee>[] {
  const fixedCols: IDataTableColumn<IAttendanceMatrixEmployee>[] = [
    {
      id: "employeeCode",
      header: t("attendance:recordsSummary.matrix.columns.employeeCode"),
      width: "112px",
      sticky: true,
      cell: (emp) => (
        <span className="font-mono text-xs text-primary truncate block" title={emp.employeeCode}>
          {emp.employeeCode}
        </span>
      ),
    },
    {
      id: "fullName",
      header: t("attendance:recordsSummary.matrix.columns.fullName"),
      width: "192px",
      sticky: true,
      cell: (emp) => (
        <div>
          <p className="truncate font-medium text-foreground" title={emp.fullName}>
            {emp.fullName}
          </p>
          <p className="truncate text-xs font-normal text-muted-foreground" title={emp.email}>
            {emp.email}
          </p>
        </div>
      ),
    },
    {
      id: "position",
      header: t("attendance:recordsSummary.matrix.columns.position"),
      width: "160px",
      sticky: true,
      cell: (emp) => (
        <span className="truncate block text-muted-foreground" title={emp.position}>
          {emp.position ?? "—"}
        </span>
      ),
    },
  ]

  const dateCols: IDataTableColumn<IAttendanceMatrixEmployee>[] = dates.map((date) => {
    const parsedDate = parseISO(date)
    return {
      id: date,
      header: (
        <div className="text-center">
          <span className="block text-xs font-semibold uppercase text-muted-foreground">
            {t(getShortWeekdayKey(parsedDate.getDay()))}
          </span>
          <span className="font-semibold text-foreground">
            {format(parsedDate, view === ATTENDANCE_MATRIX_VIEW.MONTH ? "dd" : "dd/MM")}
          </span>
        </div>
      ),
      width: view === ATTENDANCE_MATRIX_VIEW.WEEK ? "144px" : "160px",
      align: "center",
      className: "align-top p-2",
      cell: (emp) => (
        <AttendanceMatrixCell
          collapseMultiple={view === ATTENDANCE_MATRIX_VIEW.MONTH}
          shifts={emp.days.find((day) => day.date === date)?.shifts ?? []}
        />
      ),
    }
  })

  return [...fixedCols, ...dateCols]
}
