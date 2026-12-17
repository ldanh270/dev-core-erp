import { getAttendanceStatusLabel } from "@/components/attendance/attendance-ui.meta"
import { DateRangePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ATTENDANCE_STATUSES, type IAttendanceStatus } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

interface IAttendanceRecordsFiltersProps {
  startDate: string
  endDate: string
  statusFilter: IAttendanceStatus | "all"
  onDateChange: (range: { startDate: string | null; endDate: string | null }) => void
  onStatusFilterChange: (status: IAttendanceStatus | "all") => void
  onResetFilters: () => void
}

/**
 * Filter bar presenter providing date range picker and status dropdown controls.
 * Dispatches filter state changes upwards to dashboard orchestrator hooks.
 */
export function AttendanceRecordsFilters({
  startDate,
  endDate,
  statusFilter,
  onDateChange,
  onStatusFilterChange,
  onResetFilters,
}: IAttendanceRecordsFiltersProps) {
  const { t } = useLocale()

  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between border-b border-border">
      <div>
        <p className="text-sm font-semibold text-foreground">
          {t("attendance:recordsSummary.recordsFilters.title")}
        </p>
        <p className="text-xs text-muted-foreground">
          {t("attendance:recordsSummary.recordsFilters.subtitle")}
        </p>
      </div>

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
    </div>
  )
}
