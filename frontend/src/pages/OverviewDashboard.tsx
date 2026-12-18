import { DashboardLayout } from "@/components/common"
import { SubmitApplicationModal } from "@/components/features/application/SubmitApplicationModal"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"
import { OverviewKpiStrip } from "@/components/features/dashboard/OverviewKpiStrip"
import { OverviewMyTasksCard } from "@/components/features/dashboard/OverviewMyTasksCard"
import { OverviewTodayShiftCard } from "@/components/features/dashboard/OverviewTodayShiftCard"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

/**
 * Native DevCore ERP Personal Overview Dashboard powered by `DashboardLayout`.
 * Prioritizes daily actionable workspace (Today's shift + My tasks) above the fold,
 * followed by a compact secondary summary strip and the full-width weekly timetable.
 */
export default function OverviewDashboard() {
  const { t } = useLocale()
  const [modalConfig, setModalConfig] = useState<{ open: boolean; initialType?: string }>({
    open: false,
  })

  return (
    <>
      <DashboardLayout
        title={t("common:overview.title")}
        statsSection={
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
            <div className="xl:col-span-4">
              <OverviewTodayShiftCard
                onCreateApplication={() => {
                  setModalConfig({ open: true })
                }}
              />
            </div>
            <div className="min-w-0 xl:col-span-8">
              <OverviewMyTasksCard />
            </div>
          </div>
        }
        chartsSection={
          <OverviewKpiStrip
            onCreateLeaveApplication={() => {
              setModalConfig({ open: true, initialType: APPLICATION_TYPES.LEAVE.LABEL })
            }}
          />
        }
      >
        <WeeklyScheduleCalendar
          title={t("common:overview.weeklyScheduleTitle")}
          className="max-h-140"
        />
      </DashboardLayout>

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
    </>
  )
}
