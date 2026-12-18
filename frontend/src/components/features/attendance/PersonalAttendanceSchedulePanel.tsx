import { VirtualScanner } from "@/components/features/attendance/VirtualScanner"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"
import { useLocale } from "@/hooks/use-locale"

export function PersonalAttendanceSchedulePanel() {
  const { t } = useLocale()

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(19rem,21rem)_1fr] lg:items-stretch">
      <VirtualScanner />
      <WeeklyScheduleCalendar
        title={t("attendance:scannerCalendar.mySchedule.weeklyTimetableTitle")}
        className="min-h-0 lg:h-full"
      />
    </div>
  )
}
