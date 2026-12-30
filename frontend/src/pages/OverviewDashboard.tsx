import { DashboardLayout, SplitLayout } from "@/components/common"
import { SubmitApplicationModal } from "@/components/features/application/SubmitApplicationModal"
import { WeeklyScheduleCalendar } from "@/components/features/attendance/WeeklyScheduleCalendar"
import { OverviewKpiStrip } from "@/components/features/dashboard/OverviewKpiStrip"
import { OverviewTodayShiftCard } from "@/components/features/dashboard/OverviewTodayShiftCard"
import { DashboardTaskTablesLayout } from "@/components/features/project/DashboardTaskTablesLayout"
import LogTimeModal from "@/components/features/project/LogTimeModal"
import { ProjectGridCards } from "@/components/features/project/ProjectGridCards"
import { TaskContextMenu } from "@/components/features/project/context-menu/TaskContextMenu"
import { ROUTES } from "@/config/routes.config"
import { useOverviewDashboard } from "@/hooks/dashboard/use-overview-dashboard"

/**
 * Renders the personal Overview Dashboard consolidating today's shift, KPI strip,
 * active projects, assigned/reported task tables, and the weekly schedule.
 * UI only; dashboard queries, columns, and modal controls live in `useOverviewDashboard`.
 */
export default function OverviewDashboard() {
  const {
    t,
    currentUserId,
    hasAnyPermission,
    modalConfig,
    contextMenu,
    activeContextMenuTaskId,
    isLogTimeOpen,
    setIsLogTimeOpen,
    logTimeTask,
    taskColumns,
    projects,
    isLoadingProjects,
    activeProjectMembers,
    assignedTasks,
    assignedTotal,
    assignedTotalPages,
    assignedPage,
    setAssignedPage,
    assignedLimit,
    isLoadingAssigned,
    reportedTasks,
    reportedTotal,
    reportedTotalPages,
    reportedPage,
    setReportedPage,
    reportedLimit,
    isLoadingReported,
    handleCloseContextMenu,
    handleOpenLogTime,
    handleUpdateTask,
    handleRowContextMenu,
    handleOpenCreateApplication,
    handleOpenCreateLeaveApplication,
    handleCloseApplicationModal,
    handleSelectProject,
    handleAssignedLimitChange,
    handleReportedLimitChange,
  } = useOverviewDashboard()

  return (
    <>
      <DashboardLayout
        title={t("common:overview.title")}
        statsSection={
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch">
            <div className="xl:col-span-5">
              <OverviewTodayShiftCard onCreateApplication={handleOpenCreateApplication} />
            </div>
            <div className="min-w-0 xl:col-span-7">
              <OverviewKpiStrip
                variant="grid"
                onCreateLeaveApplication={handleOpenCreateLeaveApplication}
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
          className="flex-none items-stretch lg:h-170"
          left={
            <ProjectGridCards
              projects={projects}
              isLoading={isLoadingProjects}
              currentUserId={currentUserId}
              hasAnyPermission={hasAnyPermission}
              gridColsClassName="grid-cols-1"
              className="h-full max-h-170 lg:max-h-none"
              actionLink={{
                label: t("common:overview.viewAll"),
                to: ROUTES.PROJECT.LIST,
              }}
              onSelectProject={handleSelectProject}
            />
          }
          right={
            <DashboardTaskTablesLayout
              className="h-full"
              density="compact"
              taskColumns={taskColumns}
              assignedTasks={assignedTasks}
              assignedTotal={assignedTotal}
              assignedTotalPages={assignedTotalPages}
              assignedPage={assignedPage}
              assignedLimit={assignedLimit}
              isLoadingAssigned={isLoadingAssigned}
              onAssignedPageChange={setAssignedPage}
              onAssignedLimitChange={handleAssignedLimitChange}
              reportedTasks={reportedTasks}
              reportedTotal={reportedTotal}
              reportedTotalPages={reportedTotalPages}
              reportedPage={reportedPage}
              reportedLimit={reportedLimit}
              isLoadingReported={isLoadingReported}
              onReportedPageChange={setReportedPage}
              onReportedLimitChange={handleReportedLimitChange}
              onRowContextMenu={handleRowContextMenu}
              activeContextMenuTaskId={activeContextMenuTaskId}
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
          onClose={handleCloseApplicationModal}
          onSuccess={handleCloseApplicationModal}
        />
      ) : null}
    </>
  )
}
