import { DashboardLayout } from "@/components/common"
import { SubmitApplicationModal } from "@/components/features/application/SubmitApplicationModal"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"
import { OverviewKpiStrip } from "@/components/features/dashboard/OverviewKpiStrip"
import { OverviewMyTasksCard } from "@/components/features/dashboard/OverviewMyTasksCard"
import { OverviewTodayShiftCard } from "@/components/features/dashboard/OverviewTodayShiftCard"
import { Button } from "@/components/ui/button"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

import { CalendarPlus, Plus } from "lucide-react"

/**
 * Native DevCore ERP Personal Overview Dashboard powered by `DashboardLayout`.
 * Composes top KPI summary cards, today's quick attendance + assigned tasks row,
 * and a full-width weekly timetable using existing domain hooks and components.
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
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setModalConfig({ open: true, initialType: APPLICATION_TYPES.LEAVE.LABEL })
              }}
              className="gap-1.5"
            >
              <CalendarPlus className="size-4" />
              <span>{t("common:overview.createLeaveApplication")}</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setModalConfig({ open: true })
              }}
              className="gap-1.5"
            >
              <Plus className="size-4" />
              <span>{t("common:overview.createApplication")}</span>
            </Button>
          </div>
        }
        statsSection={<OverviewKpiStrip />}
        chartsSection={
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
