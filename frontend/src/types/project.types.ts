import { PROJECT_STATUS, TASK_CREATION_POLICY } from "@/config/entities/project.config"

import type { ITask } from "./task.types"

export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS]
export type TaskCreationPolicy = (typeof TASK_CREATION_POLICY)[keyof typeof TASK_CREATION_POLICY]

export interface IProject {
  id: string
  name: string
  description: string | null
  techStack: string[]
  status: ProjectStatus
  taskCreationPolicy: TaskCreationPolicy
  startDate: string | null
  expectedEndDate: string | null
  actualEndDate: string | null
  dealTargetPercent: number | null
  teamLeaderId: string | null
  createdById: string
  createdAt: string
  updatedAt: string
  teamLeader?: {
    id: string
    fullName: string
    email: string
  } | null
  createdBy?: {
    id: string
    fullName: string
    email: string
  }
  allowedTaskTrackers: string[]
}

export interface ICreateProjectDto {
  name: string
  description?: string | null
  techStack?: string[]
  status?: ProjectStatus
  taskCreationPolicy?: TaskCreationPolicy
  startDate?: string | null
  expectedEndDate?: string | null
  dealTargetPercent?: number | null
  teamLeaderId?: string | null
  allowedTaskTrackers?: string[]
}

export interface IUpdateProjectDto {
  name?: string
  description?: string | null
  techStack?: string[]
  status?: ProjectStatus
  taskCreationPolicy?: TaskCreationPolicy
  startDate?: string | null
  expectedEndDate?: string | null
  actualEndDate?: string | null
  dealTargetPercent?: number | null
  teamLeaderId?: string | null
  allowedTaskTrackers?: string[]
}

export interface IProjectListQuery {
  page?: number
  limit?: number
  search?: string
  status?: ProjectStatus
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

export interface IPaginatedProjectsDto {
  data: IProject[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface IProjectMember {
  id: string
  projectId: string
  employeeId: string
  /** PT contract rate for this project — used when approved Spent Time hits payroll. */
  hourlyRate: number | null
  /** remote = log only | onsite = one GPS check-in/day before logging hours. */
  workMode: string
  roleId: string | null
  role: { id: string; name: string; code: string; allowedTaskTrackers: string[] } | null
  createdAt: string
  employee: {
    id: string
    fullName: string
    email: string
    phoneNumber: string | null
    status: string
  }
}

export interface IGanttMember {
  id: string
  fullName: string
  email: string
  position: string | null
}

export interface IGanttLeaveDay {
  id: string
  employeeId: string
  startDate: string | Date
  endDate: string | Date
  reason: string | null
}

export interface IGanttData {
  tasks: ITask[]
  members: IGanttMember[]
  leaveDays: IGanttLeaveDay[]
}
