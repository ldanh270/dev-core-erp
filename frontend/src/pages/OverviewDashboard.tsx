import { PageContainer } from "@/components/common"
import { SubmitApplicationModal } from "@/components/features/application/SubmitApplicationModal"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"
import { OverviewAttendanceStatsCard } from "@/components/features/dashboard/OverviewAttendanceStatsCard"
import { OverviewLeaveCard } from "@/components/features/dashboard/OverviewLeaveCard"
import { OverviewMyTasksCard } from "@/components/features/dashboard/OverviewMyTasksCard"
import { OverviewPendingApprovalsCard } from "@/components/features/dashboard/OverviewPendingApprovalsCard"
import { OverviewTodayShiftCard } from "@/components/features/dashboard/OverviewTodayShiftCard"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

/**
 * Personal Overview Dashboard combining today's shift & check-in, monthly attendance metrics,
 * leave balance, pending approvals, assigned tasks, and the weekly schedule calendar.
 * Composes existing domain hooks and feature components without duplicating logic.
 */
export default function OverviewDashboard() {
  const { t } = useLocale()
  const [modalConfig, setModalConfig] = useState<{ open: boolean; initialType?: string }>({
    open: false,
  })

  return (
    <PageContainer variant="default" className="gap-4">
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[22rem_1fr]">
        <div className="space-y-4">
          <OverviewTodayShiftCard
            onCreateApplication={() => {
              setModalConfig({ open: true })
            }}
          />
          <OverviewAttendanceStatsCard />
          <OverviewLeaveCard
            onCreateLeaveApplication={() => {
              setModalConfig({ open: true, initialType: APPLICATION_TYPES.LEAVE.LABEL })
            }}
          />
        </div>

        <div className="min-w-0 space-y-4">
          <OverviewPendingApprovalsCard />
          <OverviewMyTasksCard />
          <WeeklyScheduleCalendar
            title={t("common:overview.weeklyScheduleTitle")}
            className="max-h-140 shadow-xs"
          />
        </div>
      </div>

      {modalConfig.open ? (
        <SubmitApplicationModal
          initialType={modalConfig.initialType}
          onClose={() => {
            setModalConfig({ open: false })
          }}
          onSuccess={() => {
            setModalConfig({ open: false })
          }}
        />
      ) : null}
    </PageContainer>
  )
}
