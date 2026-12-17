import { PROJECT_ROLE } from "@/config/entities/project.config"
import { getCurrentLocale, i18n } from "@/i18n"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { toast } from "@/lib/toast"
import type { IProject, IProjectMember } from "@/types/project.types"
import type { ITask } from "@/types/task.types"

/**
 * Parameters for calculating permitted task trackers based on user role and project policy.
 */
interface IComputeAllowedTrackersParams {
  trackers: Array<{ code: string }>
  project?: IProject | null
  user?: { personalEmployeeId?: string | null; id?: string | null } | null
  profile?: { personalEmployeeId?: string | null; id?: string | null } | null
  members?: IProjectMember[]
  isAdminOrGM: boolean
}

/**
 * Calculates allowable task trackers for the current user based on RBAC rules,
 * project configuration, and team role restrictions.
 */
export function computeAllowedTrackers({
  trackers,
  project,
  user,
  profile,
  members,
  isAdminOrGM,
}: IComputeAllowedTrackersParams): string[] {
  const activeTrackers = trackers.map((t) => t.code)

  const projectAllowed =
    project?.allowedTaskTrackers && project.allowedTaskTrackers.length > 0
      ? project.allowedTaskTrackers
      : activeTrackers

  const currentEmpId =
    profile?.personalEmployeeId || user?.personalEmployeeId || profile?.id || user?.id
  const currentMember = members?.find((m) => m.employeeId === currentEmpId)
  const isLeader =
    project?.teamLeaderId === user?.personalEmployeeId ||
    project?.teamLeaderId === profile?.personalEmployeeId ||
    project?.teamLeaderId === user?.id ||
    project?.teamLeaderId === profile?.id ||
    currentMember?.role?.code === PROJECT_ROLE.LEADER

  if (isAdminOrGM || isLeader) {
    return projectAllowed
  }

  const role = currentMember?.role
  if (role?.code === PROJECT_ROLE.VIEWER) {
    return []
  }

  if (role) {
    if (role.allowedTaskTrackers && role.allowedTaskTrackers.length > 0) {
      return role.allowedTaskTrackers.filter(
        (tr) => activeTrackers.length === 0 || activeTrackers.includes(tr),
      )
    }
    return projectAllowed
  }

  return projectAllowed
}

/**
 * Validates logical bounds for task start and due dates relative to each other and optional parent task dates.
 */
export function validateTaskDateConstraints(
  taskStart: string,
  taskDue: string,
  parentTaskId: string,
  projectTasks: ITask[],
): boolean {
  if (taskStart && taskDue && new Date(taskStart) > new Date(taskDue)) {
    toast.warning(i18n.t("project:tasksKanban.validation.startAfterDue"))
    return false
  }

  const dateLocale = getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  if (parentTaskId && parentTaskId !== "none") {
    const selectedParent = projectTasks.find((t) => t.id === parentTaskId)
    if (selectedParent) {
      if (
        selectedParent.startDate &&
        taskStart &&
        new Date(taskStart) < new Date(selectedParent.startDate)
      ) {
        toast.warning(
          i18n.t("project:tasksKanban.validation.subtaskStartBeforeParent", {
            date: new Date(selectedParent.startDate).toLocaleDateString(dateLocale),
          }),
        )
        return false
      }
      if (
        selectedParent.dueDate &&
        taskDue &&
        new Date(taskDue) > new Date(selectedParent.dueDate)
      ) {
        toast.warning(
          i18n.t("project:tasksKanban.validation.subtaskDueAfterParent", {
            date: new Date(selectedParent.dueDate).toLocaleDateString(dateLocale),
          }),
        )
        return false
      }
    }
  }

  return true
}
