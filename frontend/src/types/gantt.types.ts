import type { ITask } from "@/types/task.types"

/**
 * State tracking hovered task entity and mouse position for Gantt tooltips.
 */
export interface IHoveredTaskState {
  task: ITask
  isOverdue: boolean
  isCompletedEarly: boolean
  x: number
  y: number
}
