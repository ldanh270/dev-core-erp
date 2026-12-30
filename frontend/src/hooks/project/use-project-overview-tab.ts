import { TASK_STATUS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import type { ITask } from "@/types/task.types"

import { useMemo } from "react"

/** SVG donut geometry constants shared across project overview progress rings. */
export const PROJECT_DONUT_GEOMETRY = {
  RADIUS: 50,
  STROKE_WIDTH: 14,
  CIRCUMFERENCE: 2 * Math.PI * 50,
} as const

/** Aggregated task count and styling tokens for a single status slice. */
export interface ITaskStatusSegment {
  value: number
  label: string
  color: string
  text: string
  bg: string
}

/** Task status slice enriched with SVG donut arc geometry offsets. */
export interface ISegmentWithOffset extends ITaskStatusSegment {
  percent: number
  segmentPercent: number
  accumulatedOffset: number
}

/** Input options for `useProjectOverviewTab`. */
export interface IUseProjectOverviewTabOptions {
  tasks: ITask[]
  totalTasksCount: number
}

/**
 * Derives task completion percentage and SVG donut arc geometry for the
 * project overview dashboard cards.
 *
 * @param options - Project task list and authoritative total task count.
 * @returns Completed count, integer completion percentage, and non-zero status segments with arc offsets.
 */
export function useProjectOverviewTab({ tasks, totalTasksCount }: IUseProjectOverviewTabOptions) {
  const { t } = useLocale()

  return useMemo(() => {
    const todo = tasks.filter((item) => item.status === TASK_STATUS.TODO).length
    const inProgress = tasks.filter((item) => item.status === TASK_STATUS.IN_PROGRESS).length
    const inReview = tasks.filter((item) => item.status === TASK_STATUS.IN_REVIEW).length
    const doneCount = tasks.filter((item) => item.status === TASK_STATUS.DONE).length
    const reopened = tasks.filter((item) => item.status === TASK_STATUS.REOPENED).length
    const cancelled = tasks.filter((item) => item.status === TASK_STATUS.CANCELLED).length

    const completionRate = totalTasksCount > 0 ? Math.round((doneCount / totalTasksCount) * 100) : 0

    const activeSegments: ITaskStatusSegment[] = [
      {
        value: doneCount,
        label: t("project:coreDashboard.overview.statusDone"),
        color: "stroke-emerald-500",
        text: "text-emerald-500",
        bg: "bg-emerald-500",
      },
      {
        value: inProgress,
        label: t("project:coreDashboard.overview.statusInProgress"),
        color: "stroke-blue-500",
        text: "text-blue-500",
        bg: "bg-blue-500",
      },
      {
        value: inReview,
        label: t("project:coreDashboard.overview.statusInReview"),
        color: "stroke-yellow-500",
        text: "text-yellow-500",
        bg: "bg-yellow-500",
      },
      {
        value: reopened,
        label: t("project:coreDashboard.overview.statusReopened"),
        color: "stroke-purple-500",
        text: "text-purple-500",
        bg: "bg-purple-500",
      },
      {
        value: todo,
        label: t("project:coreDashboard.overview.statusTodo"),
        color: "stroke-slate-400",
        text: "text-slate-400",
        bg: "bg-slate-400",
      },
      {
        value: cancelled,
        label: t("project:coreDashboard.overview.statusCancelled"),
        color: "stroke-red-500",
        text: "text-red-500",
        bg: "bg-red-500",
      },
    ].filter((segment) => segment.value > 0)

    let accumulatedPercent = 0
    const segments: ISegmentWithOffset[] = activeSegments.map((segment) => {
      const segmentPercent = totalTasksCount > 0 ? (segment.value / totalTasksCount) * 100 : 0
      const accumulatedOffset = -(accumulatedPercent / 100) * PROJECT_DONUT_GEOMETRY.CIRCUMFERENCE
      accumulatedPercent += segmentPercent
      return {
        ...segment,
        percent: totalTasksCount > 0 ? Math.round((segment.value / totalTasksCount) * 100) : 0,
        segmentPercent,
        accumulatedOffset,
      }
    })

    return {
      done: doneCount,
      completionRate,
      segments,
    }
  }, [tasks, totalTasksCount, t])
}
