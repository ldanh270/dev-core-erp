import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  WEEKLY_SCHEDULE_OFF_SHIFT_VALUE,
  WORK_WEEK_DISPLAY_DAY_ORDER,
} from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"
import type { IWeeklyScheduleTemplateWeek, IWorkingShift } from "@/types/attendance.types"

interface ITemplateWeekGridProps {
  week: IWeeklyScheduleTemplateWeek
  shifts: IWorkingShift[]
  onDayChange: (dayOfWeek: number, shiftId: string | null) => void
}

/**
 * Presentational 7-day shift selector grid for one week inside a weekly schedule template.
 */
export function TemplateWeekGrid({ week, shifts, onDayChange }: ITemplateWeekGridProps) {
  const { t } = useLocale()
  const offLabel = t("attendance:holidaysShifts.weeklySchedules.weekGrid.off")
  const selectShiftLabel = t("attendance:holidaysShifts.weeklySchedules.weekGrid.selectShift")

  const getDayOfWeekShortText = (dayOfWeek: number): string => {
    switch (dayOfWeek) {
      case 0:
        return t("calendar.weekdaysShort.sun")
      case 1:
        return t("calendar.weekdaysShort.mon")
      case 2:
        return t("calendar.weekdaysShort.tue")
      case 3:
        return t("calendar.weekdaysShort.wed")
      case 4:
        return t("calendar.weekdaysShort.thu")
      case 5:
        return t("calendar.weekdaysShort.fri")
      case 6:
        return t("calendar.weekdaysShort.sat")
      default:
        return t("calendar.unknownWeekday")
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      {WORK_WEEK_DISPLAY_DAY_ORDER.map((dayOfWeek) => {
        const day = week.days.find((item) => item.dayOfWeek === dayOfWeek)
        const value = day?.shiftId ?? WEEKLY_SCHEDULE_OFF_SHIFT_VALUE
        const selectedShift = shifts.find((shift) => shift.id === day?.shiftId)
        const displayLabel =
          value === WEEKLY_SCHEDULE_OFF_SHIFT_VALUE
            ? offLabel
            : (selectedShift?.name ?? selectShiftLabel)

        return (
          <div key={dayOfWeek} className="min-w-0 space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              {getDayOfWeekShortText(dayOfWeek)}
            </p>
            <Select
              value={value}
              onValueChange={(next) => {
                onDayChange(dayOfWeek, next === WEEKLY_SCHEDULE_OFF_SHIFT_VALUE ? null : next)
              }}
            >
              <SelectTrigger
                className="h-9 w-full min-w-0 rounded-full px-2.5 text-xs"
                title={displayLabel}
              >
                <SelectValue placeholder={selectShiftLabel}>
                  <span className="block truncate">{displayLabel}</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={WEEKLY_SCHEDULE_OFF_SHIFT_VALUE}>{offLabel}</SelectItem>
                {shifts.map((shift) => (
                  <SelectItem key={shift.id} value={shift.id}>
                    {shift.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )
      })}
    </div>
  )
}
