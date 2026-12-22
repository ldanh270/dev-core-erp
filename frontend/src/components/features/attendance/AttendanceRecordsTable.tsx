import { getAttendanceStatusLabel } from "@/components/attendance/attendance-ui.meta"
import {
  DataTablePage,
  DateRangePicker,
  ErrorState,
  type IDataTableColumn,
  PageCard,
  StatusPill,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_VARIANTS,
  type IAttendanceStatus,
} from "@/config/entities/attendance.config"
import {
  type ISelectedEmployeeSummary,
  toSelectedEmployee,
} from "@/hooks/attendance/use-admin-attendance-dashboard"
import { useLocale } from "@/hooks/use-locale"
import { formatDate, formatTime } from "@/lib/utils"
import type { IAttendanceRecord } from "@/types/attendance.types"

import { useMemo } from "react"

import { FileCheck2 } from "lucide-react"

export { AttendanceAttentionCards } from "./AttendanceAttentionCards"
export type { IAttendanceAttentionCardsProps } from "./AttendanceAttentionCards"

const ATTENDANCE_STATUS_VARIANT_MAP = new Map<string, "success" | "warning" | "danger" | "neutral">(
  Object.entries(ATTENDANCE_STATUS_VARIANTS) as [
    string,
    "success" | "warning" | "danger" | "neutral",
  ][],
)

interface IAttendanceRecordsTableProps {
  records?: IAttendanceRecord[]
  isLoading: boolean
  isError: boolean
  startDate: string
  endDate: string
  statusFilter: IAttendanceStatus | "all"
  onDateChange: (range: { startDate: string | null; endDate: string | null }) => void
  onStatusFilterChange: (status: IAttendanceStatus | "all") => void
  onResetFilters: () => void
  selectedEmployee: ISelectedEmployeeSummary | null
  onSelectEmployee: (emp: ISelectedEmployeeSummary) => void
}

/**
 * Presenter table displaying filtered attendance logs using the shared DataTablePage primitive.
 */
export function AttendanceRecordsTable({
  records,
  isLoading,
  isError,
  startDate,
  endDate,
  statusFilter,
  onDateChange,
  onStatusFilterChange,
  onResetFilters,
  selectedEmployee,
  onSelectEmployee,
}: IAttendanceRecordsTableProps) {
  const { t } = useLocale()

  const columns = useMemo<IDataTableColumn<IAttendanceRecord>[]>(
    () => [
      {
        id: "employee",
        header: t("attendance:recordsSummary.recordsTable.columns.employee"),
        sticky: true,
        minWidth: "180px",
        cell: (record) => (
          <div>
            <p className="font-medium whitespace-nowrap">
              {record.employee?.fullName ?? record.employeeId}
            </p>
            {record.employee?.email && (
              <p className="text-xs text-muted-foreground">{record.employee.email}</p>
            )}
          </div>
        ),
      },
      {
        id: "date",
        header: t("attendance:recordsSummary.recordsTable.columns.date"),
        className: "text-muted-foreground whitespace-nowrap",
        cell: (record) => formatDate(record.date),
      },
      {
        id: "checkIn",
        header: t("attendance:recordsSummary.recordsTable.columns.checkIn"),
        className: "font-mono text-sm whitespace-nowrap",
        cell: (record) => formatTime(record.checkInAt),
      },
      {
        id: "checkOut",
        header: t("attendance:recordsSummary.recordsTable.columns.checkOut"),
        className: "font-mono text-sm whitespace-nowrap",
        cell: (record) => formatTime(record.checkOutAt),
      },
      {
        id: "totalHours",
        header: t("attendance:recordsSummary.recordsTable.columns.totalHours"),
        className: "text-muted-foreground whitespace-nowrap",
        cell: (record) => {
          const workHours = Math.floor(record.totalWorkMinutes / 60)
          const workMins = record.totalWorkMinutes % 60
          return record.totalWorkMinutes > 0
            ? `${workHours}h${workMins > 0 ? ` ${workMins}m` : ""}`
            : "—"
        },
      },
      {
        id: "status",
        header: t("attendance:recordsSummary.recordsTable.columns.status"),
        cell: (record) => (
          <StatusPill
            label={getAttendanceStatusLabel(record.status)}
            variant={ATTENDANCE_STATUS_VARIANT_MAP.get(record.status) ?? "neutral"}
          />
        ),
      },
      {
        id: "violationOt",
        header: t("attendance:recordsSummary.recordsTable.columns.violationOt"),
        hideBelow: "lg",
        className: "text-xs text-muted-foreground whitespace-nowrap",
        cell: (record) => {
          const hasAnyIssue =
            record.lateMinutes > 0 ||
            record.earlyLeaveMinutes > 0 ||
            record.overtimeMinutes > 0 ||
            (record.punchIssue && record.punchIssue !== "NONE")

          if (!hasAnyIssue) return "—"

          return (
            <>
              {record.punchIssue === "MISSING_CHECK_IN" && (
                <span className="text-destructive font-medium mr-1">Thiếu In</span>
              )}
              {record.punchIssue === "MISSING_CHECK_OUT" && (
                <span className="text-destructive font-medium mr-1">Thiếu Out</span>
              )}
              {record.lateMinutes > 0 && (
                <span className="text-warning mr-1">
                  {t("attendance:recordsSummary.recordsTableRow.lateMinutes", {
                    minutes: record.lateMinutes,
                  })}
                </span>
              )}
              {record.earlyLeaveMinutes > 0 && (
                <span className="text-warning mr-1">
                  {t("attendance:recordsSummary.recordsTableRow.earlyLeaveMinutes", {
                    minutes: record.earlyLeaveMinutes,
                  })}
                </span>
              )}
              {record.overtimeMinutes > 0 && (
                <span className="text-info">
                  {t("attendance:recordsSummary.recordsTableRow.overtimeMinutes", {
                    minutes: record.overtimeMinutes,
                  })}
                </span>
              )}
            </>
          )
        },
      },
      {
        id: "correction",
        header: t("attendance:recordsSummary.recordsTable.columns.correction"),
        cell: (record) =>
          record.correctedByApplication ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary whitespace-nowrap">
              <FileCheck2 size={11} />
              {t("attendance:recordsSummary.recordsTableRow.correctedByApplication")}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    ],
    [t],
  )

  const headerFilters = (
    <div className="flex flex-wrap items-center gap-2">
      <DateRangePicker
        startDate={startDate}
        endDate={endDate}
        onChange={onDateChange}
        size="sm"
      />

      <Select
        value={statusFilter}
        onValueChange={(val) => {
          onStatusFilterChange(val as IAttendanceStatus | "all")
        }}
      >
        <SelectTrigger size="sm" className="w-36">
          <SelectValue
            placeholder={t("attendance:recordsSummary.recordsFilters.statusPlaceholder")}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            {t("attendance:recordsSummary.recordsFilters.allStatuses")}
          </SelectItem>
          {ATTENDANCE_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {getAttendanceStatusLabel(status)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {(statusFilter !== "all" || startDate || endDate) && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onResetFilters}
          className="text-muted-foreground hover:text-foreground"
        >
          {t("attendance:recordsSummary.recordsFilters.reset")}
        </Button>
      )}
    </div>
  )

  if (isError && !isLoading) {
    return (
      <PageCard
        title={t("attendance:recordsSummary.recordsFilters.title")}
        description={t("attendance:recordsSummary.recordsFilters.subtitle")}
        headerAction={headerFilters}
      >
        <ErrorState
          description={t("attendance:recordsSummary.recordsTable.loadError")}
          onRetry={onResetFilters}
        />
      </PageCard>
    )
  }

  return (
    <DataTablePage<IAttendanceRecord>
      variant="card"
      title={t("attendance:recordsSummary.recordsFilters.title")}
      description={t("attendance:recordsSummary.recordsFilters.subtitle")}
      headerActions={headerFilters}
      columns={columns}
      data={records ?? []}
      isLoading={isLoading}
      keyExtractor={(record) => record.id}
      onRowClick={(record) => {
        onSelectEmployee(toSelectedEmployee(record))
      }}
      rowClassName={(record) =>
        selectedEmployee?.id === record.employeeId ? "bg-primary/5" : undefined
      }
      emptyState={{
        title: t("attendance:recordsSummary.recordsTable.empty"),
      }}
    />
  )
}
