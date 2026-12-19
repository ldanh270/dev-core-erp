import { DashboardLayout, PageCard, SplitLayout } from "@/components/common"
import { SubmitApplicationModal } from "@/components/features/application/SubmitApplicationModal"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"
import { OverviewKpiStrip } from "@/components/features/dashboard/OverviewKpiStrip"
import { OverviewTodayShiftCard } from "@/components/features/dashboard/OverviewTodayShiftCard"
import { DashboardTaskTablesLayout } from "@/components/features/project/DashboardTaskTablesLayout"
import LogTimeModal from "@/components/features/project/LogTimeModal"
import { ProjectGridCards } from "@/components/features/project/ProjectGridCards"
import { TaskContextMenu } from "@/components/features/project/context-menu/TaskContextMenu"
import { useTaskTableColumns } from "@/components/features/project/use-task-table-columns"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { ROUTES } from "@/config/routes.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useProjectDashboard } from "@/hooks/project/use-project-dashboard"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"

/**
 * Native DevCore ERP Personal Overview Dashboard powered by `DashboardLayout`.
 * Consolidates Today's shift/time clock, active projects, personal KPI summary,
 * assigned & reported task tables, and the full-width weekly timetable.
 */
export default function OverviewDashboard() {
  const { t } = useLocale()
  const [modalConfig, setModalConfig] = useState<{ open: boolean; initialType?: string }>({
    open: false,
  })

  const {
    user,
    hasAnyPermission,
    navigate,
    contextMenu,
    handleCloseContextMenu,
    isLogTimeOpen,
    setIsLogTimeOpen,
    logTimeTask,
    handleOpenLogTime,
    assignedPage,
    setAssignedPage,
    assignedLimit,
    setAssignedLimit,
    reportedPage,
    setReportedPage,
    reportedLimit,
    setReportedLimit,
    assignedTasks,
    assignedTasksData,
    isLoadingAssigned,
    reportedTasks,
    reportedTasksData,
    isLoadingReported,
    projects,
    isLoadingProjects,
    activeProjectMembers,
    handleUpdateTask,
    handleRowContextMenu,
    handleOpenActionMenu,
  } = useProjectDashboard()

  const taskColumns = useTaskTableColumns({ onOpenActionMenu: handleOpenActionMenu })

  return (
    <>
      <DashboardLayout
        title={t("common:overview.title")}
        statsSection={
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
            <div className="xl:col-span-5">
              <OverviewTodayShiftCard
                onCreateApplication={() => {
                  setModalConfig({ open: true })
                }}
              />
            </div>
            <div className="min-w-0 xl:col-span-7">
              <OverviewKpiStrip
                variant="grid"
                onCreateLeaveApplication={() => {
                  setModalConfig({ open: true, initialType: APPLICATION_TYPES.LEAVE.LABEL })
                }}
              />
            </div>
          </div>
        }
        chartsSection={
          <WeeklyScheduleCalendar
            title={t("common:overview.weeklyScheduleTitle")}
            className="max-h-140"
          />
        }
      >
        <SplitLayout
          ratio="wide-right"
          gapClassName="gap-4"
          className="flex-none items-stretch"
          left={
            <PageCard padding="sm" className="flex h-full flex-col">
              <ProjectGridCards
                projects={projects}
                isLoading={isLoadingProjects}
                currentUserId={user?.id}
                hasAnyPermission={hasAnyPermission}
                maxItems={3}
                gridColsClassName="grid-cols-1"
                className="flex min-h-0 flex-1 flex-col"
                action={
                  <Link
                    to={ROUTES.PROJECT.LIST}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                  >
                    <span>{t("common:overview.viewAll")}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                }
                onSelectProject={(projectId) => {
                  sessionStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.ACTIVE_PROJECT_ID, projectId)
                  navigate(`/project/${projectId}/overview`)
                }}
              />
            </PageCard>
          }
          right={
            <DashboardTaskTablesLayout
              className="h-full"
              density="compact"
              taskColumns={taskColumns}
              assignedTasks={assignedTasks}
              assignedTotal={assignedTasksData?.meta.total || 0}
              assignedTotalPages={assignedTasksData?.meta.totalPages || 0}
              assignedPage={assignedPage}
              assignedLimit={assignedLimit}
              isLoadingAssigned={isLoadingAssigned}
              onAssignedPageChange={setAssignedPage}
              onAssignedLimitChange={(newLimit) => {
                setAssignedLimit(newLimit)
                setAssignedPage(1)
              }}
              reportedTasks={reportedTasks}
              reportedTotal={reportedTasksData?.meta.total || 0}
              reportedTotalPages={reportedTasksData?.meta.totalPages || 0}
              reportedPage={reportedPage}
              reportedLimit={reportedLimit}
              isLoadingReported={isLoadingReported}
              onReportedPageChange={setReportedPage}
              onReportedLimitChange={(newLimit) => {
                setReportedLimit(newLimit)
                setReportedPage(1)
              }}
              onRowContextMenu={handleRowContextMenu}
              activeContextMenuTaskId={contextMenu.isOpen ? contextMenu.task?.id : null}
            />
          }
        />
      </DashboardLayout>

      <TaskContextMenu
        isOpen={contextMenu.isOpen}
        x={contextMenu.x}
        y={contextMenu.y}
        task={contextMenu.task}
        projectMembers={activeProjectMembers}
        onClose={handleCloseContextMenu}
        onUpdateTask={handleUpdateTask}
        onLogTime={handleOpenLogTime}
      />

      {logTimeTask ? (
        <LogTimeModal
          open={isLogTimeOpen}
          onOpenChange={setIsLogTimeOpen}
          taskId={logTimeTask.id}
          taskTitle={logTimeTask.title}
        />
      ) : null}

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
