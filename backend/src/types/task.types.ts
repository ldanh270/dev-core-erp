import { TASK_PRIORITIES, TASK_STATUSES, TASK_TRACKERS } from "@/configs/entities/project.config.ts"

/**
 * Type representing the tracker of a Task (e.g., feature, bug, support)
 */
export type TaskTracker = string

/**
 * Type representing the priority level of a Task (e.g., low, medium, high)
 */
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

/**
 * Type representing the current status of a Task (e.g., todo, in_progress, review, done)
 */
export type TaskStatus = (typeof TASK_STATUSES)[number]

/**
 * Domain model representing a Task associated with a Project
 */
export interface ITask {
  id: string
  projectId: string
  title: string
  description: string | null
  tracker: TaskTracker
  priority: TaskPriority
  status: TaskStatus
  statusId: string | null
  assigneeId: string | null
  createdById: string
  startDate: Date | null
  dueDate: Date | null
  completedAt: Date | null
  estimatedTime: number | null
  progress: number
  resultUrl: string | null
  resultNotes: string | null
  rejectionReason: string | null
  parentTaskId: string | null
  createdAt: Date
  updatedAt: Date
  /**
   * Parent project information containing the project's task creation policy
   */
  project?: {
    id: string
    name: string
    taskCreationPolicy: string
    teamLeaderId: string | null
  }
  /**
   * The employee assigned to resolve the task
   */
  assignee?: {
    id: string
    fullName: string
    email: string
  } | null
  /**
   * The employee who created the task
   */
  createdBy?: {
    id: string
    fullName: string
    email: string
  }
}

/**
 * Data Transfer Object for creating a new Task
 */
export interface ICreateTaskDto {
  projectId: string
  title: string
  description?: string | null
  tracker?: TaskTracker
  priority?: TaskPriority
  status?: TaskStatus
  statusId?: string | null
  assigneeId?: string | null
  startDate?: Date | string | null
  dueDate?: Date | string | null
  estimatedTime?: number | null
  progress?: number
  parentTaskId?: string | null
}

/**
 * Data Transfer Object for updating an existing Task
 */
export interface IUpdateTaskDto {
  title?: string
  description?: string | null
  tracker?: TaskTracker
  priority?: TaskPriority
  status?: TaskStatus
  statusId?: string | null
  assigneeId?: string | null
  startDate?: Date | string | null
  dueDate?: Date | string | null
  completedAt?: Date | string | null
  estimatedTime?: number | null
  progress?: number
  resultUrl?: string | null
  resultNotes?: string | null
  rejectionReason?: string | null
  parentTaskId?: string | null
}

/**
 * Query parameters for filtering and paginating a list of tasks
 */
export interface ITaskListQuery {
  projectId?: string
  page?: number
  limit?: number
  search?: string
  tracker?: TaskTracker
  status?: TaskStatus
  statusId?: string
  priority?: TaskPriority
  assigneeId?: string
  createdById?: string
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

/**
 * Standard Paginated Response envelope for Task list requests
 */
export interface IPaginatedTasksDto {
  data: ITask[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface ICompletedTaskSuggestionRow {
  id: string
  title: string
  estimatedTime: number | null
}

/**
 * Repository interface for managing Task database transactions
 */
export interface ITaskRepository {
  findById(id: string): Promise<ITask | null>
  listTasks(query: ITaskListQuery): Promise<IPaginatedTasksDto>
  countActiveByAssignees?(assigneeIds: string[]): Promise<Map<string, number>>
  listRecentCompletedByAssignees?(
    assigneeIds: string[],
    perAssigneeLimit?: number,
  ): Promise<Map<string, ICompletedTaskSuggestionRow[]>>
  createTask(data: ICreateTaskDto & { createdById: string }): Promise<ITask>
  updateTask(id: string, data: IUpdateTaskDto): Promise<ITask | null>
  deleteTask(id: string): Promise<boolean>
  updateTasksStatusId(
    projectId: string,
    fromStatusId: string,
    toStatusId: string | null,
  ): Promise<void>
  syncLegacyStatus(statusId: string, legacyStatus: TaskStatus): Promise<void>
}

/**
 * Service interface implementing Task management business logic
 */
export interface ITaskService {
  getTask(id: string, userId: string): Promise<ITask | null>
  listTasks(query: ITaskListQuery, userId: string): Promise<IPaginatedTasksDto>
  createTask(data: ICreateTaskDto, userId: string): Promise<ITask>
  updateTask(id: string, data: IUpdateTaskDto, userId: string): Promise<ITask | null>
  deleteTask(id: string, userId: string): Promise<boolean>
}
