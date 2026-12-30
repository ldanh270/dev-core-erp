import { DataTablePage, DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  ATTENDANCE_MATRIX_VIEW,
  ATTENDANCE_MATRIX_VIEW_VALUES,
} from "@/config/entities/attendance.config"
import { useAttendanceMatrixView } from "@/hooks/attendance/use-attendance-matrix"
import { useLocale } from "@/hooks/use-locale"
import type { IAttendanceMatrixEmployee } from "@/types/attendance.types"

import { ChevronLeft, ChevronRight } from "lucide-react"

/**
 * Renders the admin workforce attendance matrix table with URL-synced week/month
 * toggle, anchor date picker, and employee search.
 * Presentation only; URL state, query, and columns live in `useAttendanceMatrixView`.
 */
export function AttendanceMatrix() {
  const { t } = useLocale()
  const {
    search,
    setSearch,
    handleClearSearch,
    view,
    setView,
    anchor,
    periodLabel,
    movePeriod,
    handlePeriodChange,
    columns,
    employees,
    isLoading,
    isFetching,
  } = useAttendanceMatrixView()

  return (
    <DataTablePage<IAttendanceMatrixEmployee>
      title={t("attendance:recordsSummary.matrix.title")}
      description={t("attendance:recordsSummary.matrix.description")}
      variant="viewport"
      search={{
        placeholder: t("attendance:recordsSummary.matrix.searchPlaceholder"),
        value: search,
        onSearch: setSearch,
        onClear: handleClearSearch,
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
              onChange={handlePeriodChange}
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
      data={employees}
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
