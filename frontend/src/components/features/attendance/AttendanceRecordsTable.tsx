import { PageCard } from "@/components/common"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { IAttendanceStatus } from "@/config/entities/attendance.config"
import type { ISelectedEmployeeSummary } from "@/hooks/attendance/use-admin-attendance-dashboard"
import { useLocale } from "@/hooks/use-locale"
import type { IAttendanceRecord } from "@/types/attendance.types"

import { Loader2 } from "lucide-react"

import { AttendanceRecordsFilters } from "./AttendanceRecordsFilters"
import { AttendanceRecordsTableRow } from "./AttendanceRecordsTableRow"

export { AttendanceAttentionCards } from "./AttendanceAttentionCards"
export type { IAttendanceAttentionCardsProps } from "./AttendanceAttentionCards"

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
 * Presenter table displaying filtered attendance logs with inline state indicators.
 * Encapsulates table header rows, loading spinner, and empty state rendering.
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

  return (
    <PageCard padding="none">
      <AttendanceRecordsFilters
        startDate={startDate}
        endDate={endDate}
        statusFilter={statusFilter}
        onDateChange={onDateChange}
        onStatusFilterChange={onStatusFilterChange}
        onResetFilters={onResetFilters}
      />

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.employee")}
              </TableHead>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.date")}
              </TableHead>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.checkIn")}
              </TableHead>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.checkOut")}
              </TableHead>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.totalHours")}
              </TableHead>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.status")}
              </TableHead>
              <TableHead className="px-4 py-3 hidden lg:table-cell">
                {t("attendance:recordsSummary.recordsTable.columns.violationOt")}
              </TableHead>
              <TableHead className="px-4 py-3">
                {t("attendance:recordsSummary.recordsTable.columns.correction")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="size-4  animate-spin text-primary" />
                    {t("attendance:recordsSummary.recordsTable.loading")}
                  </div>
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={8} className="py-8 text-center text-destructive">
                  {t("attendance:recordsSummary.recordsTable.loadError")}
                </TableCell>
              </TableRow>
            ) : !records?.length ? (
              <TableRow>
                <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                  {t("attendance:recordsSummary.recordsTable.empty")}
                </TableCell>
              </TableRow>
            ) : (
              records.map((record) => (
                <AttendanceRecordsTableRow
                  key={record.id}
                  record={record}
                  isSelected={selectedEmployee?.id === record.employeeId}
                  onSelectEmployee={onSelectEmployee}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </PageCard>
  )
}
