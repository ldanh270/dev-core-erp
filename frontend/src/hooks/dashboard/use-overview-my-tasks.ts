import { TASK_STATUS } from "@/config/entities/project.config"
import { useProfile } from "@/hooks/use-profile"
import { taskApi } from "@/lib/api/task.api"
import type { ITask } from "@/types/task.types"

import { useMemo } from "react"

import { useQuery } from "@tanstack/react-query"

const OVERVIEW_TASKS_FETCH_LIMIT = 100
const OVERVIEW_TASKS_VISIBLE_LIMIT = 5

function isClosedStatus(status: ITask["status"]): boolean {
  return status === TASK_STATUS.DONE || status === TASK_STATUS.CANCELLED
}

function getStartOfTodayTimestamp(): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today.getTime()
}

/** Returns true when an open task has a due date strictly before today (local midnight). */
export function isOverviewTaskOverdue(task: ITask, todayStartMs: number): boolean {
  if (isClosedStatus(task.status) || !task.dueDate) return false
  return new Date(task.dueDate).getTime() < todayStartMs
}

export interface IUseOverviewMyTasksResult {
  visibleTasks: ITask[]
  openCount: number
  overdueCount: number
  todayStartMs: number
  isLoading: boolean
}

/**
 * Shared hook powering both `OverviewMyTasksCard` and `OverviewKpiStrip` (DRY).
 * Fetches up to 100 assigned tasks so open/overdue totals are accurate, excludes
 * completed/cancelled items from the action list, and ranks overdue / nearest-due
 * tasks first before slicing the top 5 rows.
 */
export function useOverviewMyTasks(): IUseOverviewMyTasksResult {
  const { data: profile } = useProfile()

  const { data: taskResponse, isLoading } = useQuery({
    queryKey: ["overview-my-tasks", profile?.id],
    queryFn: () =>
      taskApi.list({
        assigneeId: profile?.id,
        limit: OVERVIEW_TASKS_FETCH_LIMIT,
        sortBy: "updatedAt",
        sortOrder: "desc",
      }),
    enabled: Boolean(profile?.id),
  })

  return useMemo(() => {
    const todayStartMs = getStartOfTodayTimestamp()
    const allTasks = taskResponse?.data ?? []
    const openTasks = allTasks.filter((task) => !isClosedStatus(task.status))

    const overdueCount = openTasks.filter((task) =>
      isOverviewTaskOverdue(task, todayStartMs),
    ).length

    const sortedOpenTasks = [...openTasks].sort((a, b) => {
      const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY
      const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY
      if (aDue !== bDue) return aDue - bDue
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })

    return {
      visibleTasks: sortedOpenTasks.slice(0, OVERVIEW_TASKS_VISIBLE_LIMIT),
      openCount: openTasks.length,
      overdueCount,
      todayStartMs,
      isLoading,
    }
  }, [taskResponse?.data, isLoading])
}
