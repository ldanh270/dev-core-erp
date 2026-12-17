import { PageContainer, PageHeader } from "@/components/common"
import { DashboardTaskTablesLayout } from "@/components/features/project/DashboardTaskTablesLayout"
import LogTimeModal from "@/components/features/project/LogTimeModal"
import { ProjectGridCards } from "@/components/features/project/ProjectGridCards"
import { TaskContextMenu } from "@/components/features/project/context-menu/TaskContextMenu"
import { useTaskTableColumns } from "@/components/features/project/use-task-table-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useProjectDashboard } from "@/hooks/project/use-project-dashboard"
import { useLocale } from "@/hooks/use-locale"

/**
 * Tier 2 Page Orchestrator for personal project dashboard, task queues, and quick actions.
 */
export default function ProjectDashboard() {
  const { t } = useLocale()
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
    <PageContainer variant="table">
      <PageHeader
        title={t("project:coreDashboard.dashboard.title")}
        description={t("project:coreDashboard.dashboard.description")}
      />

      <ProjectGridCards
        projects={projects}
        isLoading={isLoadingProjects}
        currentUserId={user?.id}
        hasAnyPermission={hasAnyPermission}
        onSelectProject={(projectId) => {
          sessionStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.ACTIVE_PROJECT_ID, projectId)
          navigate(`/project/${projectId}/overview`)
        }}
      />

      <DashboardTaskTablesLayout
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

      {logTimeTask && (
        <LogTimeModal
          open={isLogTimeOpen}
          onOpenChange={setIsLogTimeOpen}
          taskId={logTimeTask.id}
          taskTitle={logTimeTask.title}
        />
      )}
    </PageContainer>
  )
}
