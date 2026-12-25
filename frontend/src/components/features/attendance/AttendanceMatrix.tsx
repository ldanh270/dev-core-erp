import { DataTablePage, DatePicker, type IDataTableColumn } from "@/components/common"
import { AttendanceMatrixCell } from "@/components/features/attendance/AttendanceMatrixCell"
import { Button } from "@/components/ui/button"
import {
  ATTENDANCE_MATRIX_VIEW,
  ATTENDANCE_MATRIX_VIEW_VALUES,
  type IAttendanceMatrixView,
} from "@/config/entities/attendance.config"
import { useAttendanceMatrix } from "@/hooks/attendance/use-attendance"
import { useLocale } from "@/hooks/use-locale"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { IAttendanceMatrixEmployee } from "@/types/attendance.types"
import { getMatrixDates } from "@/utils/attendance/attendance-matrix.util"

import { useMemo } from "react"

import dayjs from "dayjs"
import { ChevronLeft, ChevronRight } from "lucide-react"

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

/** Admin workforce attendance matrix powered by enterprise master primitive DataTablePage. */
export function AttendanceMatrix() {
  const { t } = useLocale()
  const { search, setSearch, getParam, setParam } = useTableUrlState()
  const rawView = getParam("view", ATTENDANCE_MATRIX_VIEW.WEEK)
  const view: IAttendanceMatrixView =
    rawView === ATTENDANCE_MATRIX_VIEW.MONTH
      ? ATTENDANCE_MATRIX_VIEW.MONTH
      : ATTENDANCE_MATRIX_VIEW.WEEK
  const defaultAnchor = useMemo(() => dayjs().format("YYYY-MM-DD"), [])
  const anchor = getParam("anchor", defaultAnchor)

  const setView = (nextView: IAttendanceMatrixView) => {
    setParam("view", nextView, ATTENDANCE_MATRIX_VIEW.WEEK)
  }

  const setAnchor = (nextAnchor: string) => {
    setParam("anchor", nextAnchor, defaultAnchor)
  }

  const query = useMemo(
    () => ({ view, anchor, search: search.trim() || undefined }),
    [view, anchor, search],
  )
  const { data, isLoading, isFetching } = useAttendanceMatrix(query)
  const dates = useMemo(() => (data ? getMatrixDates(data.rangeStart, data.rangeEnd) : []), [data])

  const periodLabel = data
    ? view === ATTENDANCE_MATRIX_VIEW.MONTH
      ? t("attendance:recordsSummary.matrix.monthPeriod", {
          period: dayjs(data.rangeStart).format("MM/YYYY"),
        })
      : `${dayjs(data.rangeStart).format("DD/MM/YYYY")} – ${dayjs(data.rangeEnd).format("DD/MM/YYYY")}`
    : t("attendance:recordsSummary.matrix.loading")

  const movePeriod = (direction: number) => {
    const unit =
      view === ATTENDANCE_MATRIX_VIEW.MONTH
        ? ATTENDANCE_MATRIX_VIEW.MONTH
        : ATTENDANCE_MATRIX_VIEW.WEEK
    setAnchor(dayjs(anchor).add(direction, unit).format("YYYY-MM-DD"))
  }

  const handlePeriodChange = (value: string) => {
    if (!value) return
    setAnchor(value)
  }

  const columns = useMemo<IDataTableColumn<IAttendanceMatrixEmployee>[]>(() => {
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

    const dateCols: IDataTableColumn<IAttendanceMatrixEmployee>[] = dates.map((date) => ({
      id: date,
      header: (
        <div className="text-center">
          <span className="block text-xs font-semibold uppercase text-muted-foreground">
            {t(getShortWeekdayKey(dayjs(date).day()))}
          </span>
          <span className="font-semibold text-foreground">
            {dayjs(date).format(view === ATTENDANCE_MATRIX_VIEW.MONTH ? "DD" : "DD/MM")}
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
    }))

    return [...fixedCols, ...dateCols]
  }, [dates, view, t])

  return (
    <DataTablePage<IAttendanceMatrixEmployee>
      title={t("attendance:recordsSummary.matrix.title")}
      description={t("attendance:recordsSummary.matrix.description")}
      variant="viewport"
      search={{
        placeholder: t("attendance:recordsSummary.matrix.searchPlaceholder"),
        value: search,
        onSearch: setSearch,
        onClear: () => {
          setSearch("")
        },
      }}
      filters={
        <div className="flex h-10 items-center rounded-full border border-border/80 p-1 bg-secondary/40">
          {ATTENDANCE_MATRIX_VIEW_VALUES.map((item) => (
            <Button
              key={item}
              size="sm"
              className="rounded-full text-xs font-semibold px-3.5 h-8"
              variant={view === item ? "default" : "ghost"}
              onClick={() => {
                setView(item)
              }}
            >
              {item === ATTENDANCE_MATRIX_VIEW.WEEK
                ? t("attendance:recordsSummary.matrix.viewWeek")
                : t("attendance:recordsSummary.matrix.viewMonth")}
            </Button>
          ))}
        </div>
      }
      toolbarActions={
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="icon"
            className="rounded-full size-10 shrink-0"
            aria-label={t("attendance:recordsSummary.matrix.prevPeriodAriaLabel")}
            onClick={() => {
              movePeriod(-1)
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="w-44">
            <DatePicker
              value={anchor}
              size="default"
              clearable={false}
              onChange={(val) => {
                if (val) handlePeriodChange(val)
              }}
            />
          </div>
          <div className="flex h-10 items-center justify-center min-w-44 px-4 rounded-full border border-border bg-muted/30 text-sm font-semibold text-foreground shadow-xs">
            {periodLabel}
          </div>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full size-10 shrink-0"
            aria-label={t("attendance:recordsSummary.matrix.nextPeriodAriaLabel")}
            onClick={() => {
              movePeriod(1)
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      }
      columns={columns}
      data={data?.employees ?? []}
      keyExtractor={(emp) => emp.employeeId}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={{
        title: search
          ? t("attendance:recordsSummary.matrix.emptySearchTitle")
          : t("attendance:recordsSummary.matrix.emptyTitle"),
        description: search
          ? t("attendance:recordsSummary.matrix.emptySearchDescription", { search })
          : t("attendance:recordsSummary.matrix.emptyDescription"),
      }}
    />
  )
}
