import { TASK_PRIORITIES, TASK_STATUSES, TASK_TRACKERS } from "@/config/entities/project.config"

/** Supported task tracker label union for project task filtering and forms. */
export type TaskTracker = (typeof TASK_TRACKERS)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]
export type TaskStatus = (typeof TASK_STATUSES)[number]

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
  startDate: string | null
  dueDate: string | null
  completedAt: string | null
  estimatedTime: number | null
  progress: number
  resultUrl?: string | null
  resultNotes?: string | null
  rejectionReason?: string | null
  parentTaskId?: string | null
  spentTimes?: ITaskSpentTime[]
  createdAt: string
  updatedAt: string
  project?: {
    id: string
    name: string
    taskCreationPolicy: string
    teamLeaderId: string | null
  }
  assignee?: {
    id: string
    fullName: string
    email: string
  } | null
  createdBy?: {
    id: string
    fullName: string
    email: string
  }
}

export interface ICreateTaskDto {
  projectId: string
  title: string
  description?: string | null
  tracker?: TaskTracker
  priority?: TaskPriority
  status?: TaskStatus
  statusId?: string | null
  assigneeId?: string | null
  startDate?: string | null
  dueDate?: string | null
  estimatedTime?: number | null
  progress?: number
  parentTaskId?: string | null
}

export interface IUpdateTaskDto {
  title?: string
  description?: string | null
  tracker?: TaskTracker
  priority?: TaskPriority
  status?: TaskStatus
  statusId?: string | null
  assigneeId?: string | null
  startDate?: string | null
  dueDate?: string | null
  completedAt?: string | null
  estimatedTime?: number | null
  progress?: number
  resultUrl?: string | null
  resultNotes?: string | null
  rejectionReason?: string | null
  parentTaskId?: string | null
}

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

export interface IPaginatedTasksDto {
  data: ITask[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}
export interface ITaskSpentTime {
  id: string
  employeeId: string
  hours: number
  comment: string | null
  activity: string
  date: string
}
