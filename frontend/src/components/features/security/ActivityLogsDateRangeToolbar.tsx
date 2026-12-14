import { DateRangePicker, TYPOGRAPHY } from "@/components/common"

/** Props for `ActivityLogsDateRangeToolbar`. */
export interface IActivityLogsDateRangeToolbarProps {
  fromDate?: string
  toDate?: string
  onDateRangeChange: (dates: { startDate?: string; endDate?: string }) => void
}

/** Date range picker toolbar for filtering activity logs across start/end dates. */
export function ActivityLogsDateRangeToolbar({
  fromDate,
  toDate,
  onDateRangeChange,
}: IActivityLogsDateRangeToolbarProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className={TYPOGRAPHY.TOOLBAR_LABEL}>Lọc theo ngày:</span>
      <DateRangePicker
        startDate={fromDate || null}
        endDate={toDate || null}
        onChange={({ startDate, endDate }) => {
          onDateRangeChange({
            startDate: startDate || undefined,
            endDate: endDate || undefined,
          })
        }}
        size="default"
        placeholder="Chọn khoảng ngày..."
        className="w-[210px] shrink-0 rounded-full"
      />
    </div>
  )
}
