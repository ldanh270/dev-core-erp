import { useTaskTableColumns } from "@/components/features/project/use-task-table-columns"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useProjectDashboard } from "@/hooks/project/use-project-dashboard"
import { useLocale } from "@/hooks/use-locale"

import { useCallback, useState } from "react"

/** Modal visibility and optional preset application type for quick submission from the dashboard. */
export interface IOverviewApplicationModalConfig {
  open: boolean
  initialType?: string
}

/**
 * Orchestrates the personal Overview Dashboard by combining project/task dashboard queries,
 * task table columns, quick application modal state, and project navigation handlers.
 *
 * @returns Translation helper, project/task state, column definitions, modal controls, and callbacks.
 */
export function useOverviewDashboard() {
  const { t } = useLocale()
  const [modalConfig, setModalConfig] = useState<IOverviewApplicationModalConfig>({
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

  const handleOpenCreateApplication = useCallback(() => {
    setModalConfig({ open: true })
  }, [])

  const handleOpenCreateLeaveApplication = useCallback(() => {
    setModalConfig({ open: true, initialType: APPLICATION_TYPES.LEAVE.LABEL })
  }, [])

  const handleCloseApplicationModal = useCallback(() => {
    setModalConfig({ open: false })
  }, [])

  const handleSelectProject = useCallback(
    (projectId: string) => {
      sessionStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.ACTIVE_PROJECT_ID, projectId)
      navigate(`/project/${projectId}/overview`)
    },
    [navigate],
  )

  const handleAssignedLimitChange = useCallback(
    (newLimit: number) => {
      setAssignedLimit(newLimit)
      setAssignedPage(1)
    },
    [setAssignedLimit, setAssignedPage],
  )

  const handleReportedLimitChange = useCallback(
    (newLimit: number) => {
      setReportedLimit(newLimit)
      setReportedPage(1)
    },
    [setReportedLimit, setReportedPage],
  )

  return {
    t,
    currentUserId: user?.id,
    hasAnyPermission,
    modalConfig,
    contextMenu,
    activeContextMenuTaskId: contextMenu.isOpen ? contextMenu.task?.id : null,
    isLogTimeOpen,
    setIsLogTimeOpen,
    logTimeTask,
    taskColumns,
    projects,
    isLoadingProjects,
    activeProjectMembers,
    assignedTasks,
    assignedTotal: assignedTasksData?.meta.total || 0,
    assignedTotalPages: assignedTasksData?.meta.totalPages || 0,
    assignedPage,
    setAssignedPage,
    assignedLimit,
    isLoadingAssigned,
    reportedTasks,
    reportedTotal: reportedTasksData?.meta.total || 0,
    reportedTotalPages: reportedTasksData?.meta.totalPages || 0,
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
  }
}
