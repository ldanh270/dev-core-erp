import { DateRangePicker, TYPOGRAPHY } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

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
  const { t } = useLocale()

  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className={TYPOGRAPHY.TOOLBAR_LABEL}>
        {t("security:accessLogs.activityLogs.filters.dateRangeLabel")}
      </span>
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
        placeholder={t("security:accessLogs.activityLogs.filters.dateRangePlaceholder")}
        className="w-[210px] shrink-0 rounded-full"
      />
    </div>
  )
}
