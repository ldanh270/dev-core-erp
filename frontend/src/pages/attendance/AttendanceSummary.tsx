import { DashboardLayout } from "@/components/common"
import { AttendanceMonthPicker } from "@/components/features/attendance/AttendanceMonthPicker"
import { AttendanceSummaryContent } from "@/components/features/attendance/AttendanceSummaryContent"
import { useAttendanceSummaryPeriod } from "@/hooks/attendance/use-attendance-summary-period"
import { useLocale } from "@/hooks/use-locale"

/**
 * Standardized Attendance Summary Dashboard.
 * Powered by DashboardLayout shared component and useAttendanceSummaryPeriod hook.
 */
export default function AttendanceSummary() {
  const { t } = useLocale()
  const { year, month, goToPrev, goToNext } = useAttendanceSummaryPeriod()

  return (
    <DashboardLayout
      title={t("attendance:recordsSummary.summaryPage.title")}
      description={t("attendance:recordsSummary.summaryPage.description")}
      actions={
        <AttendanceMonthPicker year={year} month={month} onPrev={goToPrev} onNext={goToNext} />
      }
      statsSection={<AttendanceSummaryContent year={year} month={month} />}
    />
  )
}
