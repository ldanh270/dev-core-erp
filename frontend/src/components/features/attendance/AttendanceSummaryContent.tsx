import { PageCard } from "@/components/common"
import { AttendanceMonthPicker } from "@/components/features/attendance/AttendanceMonthPicker"
import { AttendanceSummaryStatCard } from "@/components/features/attendance/AttendanceSummaryStatCard"
import { useAttendanceSummaryContent } from "@/hooks/attendance/use-attendance-summary-content"
import { useLocale } from "@/hooks/use-locale"
import { formatHours } from "@/utils/attendance/format-hours"

import {
  AlarmClock,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarX2,
  Clock,
  Loader2,
  TimerReset,
} from "lucide-react"

/** Props for the monthly attendance KPI summary grid. */
export interface IAttendanceSummaryContentProps {
  employeeId?: string
  year?: number
  month?: number
}

/**
 * Renders the eight-card monthly attendance KPI grid with an optional self-contained
 * month picker when `year` and `month` are not externally controlled.
 * Presentation only; queries and KPI derivations live in `useAttendanceSummaryContent`.
 *
 * @param props - Optional target employee ID and controlled year/month values (`IAttendanceSummaryContentProps`).
 */
export function AttendanceSummaryContent({
  employeeId,
  year,
  month,
}: IAttendanceSummaryContentProps) {
  const { t } = useLocale()
  const {
    internalYear,
    internalMonth,
    isExternalControl,
    isLoading,
    goToPrev,
    goToNext,
    totalWorkMinutes,
    scheduledShiftCount,
    workedShiftCount,
    completionRate,
    averageWorkMinutes,
    onTimeCount,
    lateCount,
    absentCount,
    overtimeCount,
    earlyLeaveCount,
  } = useAttendanceSummaryContent({ employeeId, year, month })

  return (
    <div className="space-y-4">
      {!isExternalControl && (
        <div className="flex items-center justify-end">
          <AttendanceMonthPicker
            year={internalYear}
            month={internalMonth}
            onPrev={goToPrev}
            onNext={goToNext}
          />
        </div>
      )}

      {isLoading ? (
        <PageCard className="flex h-40 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </PageCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.totalWorkHoursTitle")}
            value={formatHours(totalWorkMinutes)}
            description={t("attendance:recordsSummary.summaryContent.totalWorkHoursDescription")}
            icon={Clock}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.scheduledShiftsTitle")}
            value={scheduledShiftCount}
            description={t("attendance:recordsSummary.summaryContent.scheduledShiftsDescription")}
            icon={BriefcaseBusiness}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.workedShiftsTitle")}
            value={workedShiftCount}
            description={t("attendance:recordsSummary.summaryContent.workedShiftsDescription", {
              rate: completionRate,
            })}
            icon={CalendarCheck}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.averagePerShiftTitle")}
            value={formatHours(averageWorkMinutes)}
            description={t("attendance:recordsSummary.summaryContent.averagePerShiftDescription")}
            icon={TimerReset}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.onTimeTitle")}
            value={onTimeCount}
            description={t("attendance:recordsSummary.summaryContent.onTimeDescription")}
            icon={CalendarCheck}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.lateTitle")}
            value={lateCount}
            description={t("attendance:recordsSummary.summaryContent.lateDescription")}
            icon={AlarmClock}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.absentTitle")}
            value={absentCount}
            description={t("attendance:recordsSummary.summaryContent.absentDescription")}
            icon={CalendarX2}
          />
          <AttendanceSummaryStatCard
            title={t("attendance:recordsSummary.summaryContent.overtimeEarlyLeaveTitle")}
            value={`${overtimeCount} / ${earlyLeaveCount}`}
            description={t(
              "attendance:recordsSummary.summaryContent.overtimeEarlyLeaveDescription",
            )}
            icon={TimerReset}
          />
        </div>
      )}
    </div>
  )
}
