import { VirtualScanner } from "@/components/features/attendance/VirtualScanner"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"

export function PersonalAttendanceSchedulePanel() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(18rem,22rem)_1fr] lg:items-start">
      <VirtualScanner />
      <WeeklyScheduleCalendar title="Thời khóa biểu tuần" />
    </div>
  )
}
