import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { getWeekStart } from "@/utils/attendance/get-week-start"

interface IWeekPickerActionsProps {
  weekStartIso: string
  weekRangeLabel: string
  onWeekStartChange: (weekStart: Date) => void
  /** Optional bounds for part-time availability week picker (earliest submitted week). */
  minWeekStartIso?: string
  defaultWeekStart?: Date
  defaultWeekLabel?: string
}

/** Renders previous/next week navigation and jump-to-today controls for calendar views. */
export function WeekPickerActions({
  weekStartIso,
  weekRangeLabel,
  onWeekStartChange,
  minWeekStartIso,
  defaultWeekStart,
  defaultWeekLabel,
}: IWeekPickerActionsProps) {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-2">
      <div className="w-52">
        <DatePicker
          value={weekStartIso}
          minDate={minWeekStartIso}
          size="default"
          clearable={false}
          placeholder={weekRangeLabel}
          onChange={(val) => {
            if (!val) return
            onWeekStartChange(getWeekStart(new Date(val)))
          }}
        />
      </div>
      <Button
        className="rounded-full px-4 h-10 font-semibold text-sm"
        onClick={() => {
          onWeekStartChange(defaultWeekStart ?? getWeekStart(new Date()))
        }}
      >
        {defaultWeekLabel ?? t("common:datePicker.today")}
      </Button>
    </div>
  )
}
