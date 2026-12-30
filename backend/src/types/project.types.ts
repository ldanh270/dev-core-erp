import { PROJECT_STATUS, TASK_CREATION_POLICY } from "@/configs/entities/project.config.ts"

import type { ProjectRole } from "@prisma/client"

import { ITask, TaskTracker } from "./task.types.ts"

/**
 * Type representing the status of a Project (e.g., active, completed, suspended)
 */
export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS]

/**
 * Type representing the policy for creating tasks in a project
 * e.g., 'leader_only' (only Team Leader/Admin can create) or 'all_members' (any member can create)
 */
export type TaskCreationPolicy = (typeof TASK_CREATION_POLICY)[keyof typeof TASK_CREATION_POLICY]

/**
 * Domain model representing a Project within the system
 */
export interface IProject {
  id: string
  name: string
  description: string | null
  techStack: string[]
  status: ProjectStatus
  taskCreationPolicy: TaskCreationPolicy
  startDate: Date | null
  expectedEndDate: Date | null
  actualEndDate: Date | null
  dealTargetPercent: number | null
  teamLeaderId: string | null
  createdById: string
  createdAt: Date
  updatedAt: Date
  allowedTaskTrackers: TaskTracker[]
  /**
   * The team leader assigned to this project
   */
  teamLeader?: {
    id: string
    fullName: string
    email: string
  } | null
  /**
   * The user/employee who created the project record
   */
  createdBy?: {
    id: string
    fullName: string
    email: string
  }
}

/**
 * Data Transfer Object for creating a new Project
 */
export interface ICreateProjectDto {
  name: string
  description?: string | null
  techStack?: string[]
  status?: ProjectStatus
  taskCreationPolicy?: TaskCreationPolicy
  startDate?: Date | string | null
  expectedEndDate?: Date | string | null
  dealTargetPercent?: number | null
  teamLeaderId?: string | null
  allowedTaskTrackers?: TaskTracker[]
}

/**
 * Data Transfer Object for updating an existing Project
 */
export interface IUpdateProjectDto {
  name?: string
  description?: string | null
  techStack?: string[]
  status?: ProjectStatus
  taskCreationPolicy?: TaskCreationPolicy
  startDate?: Date | string | null
  expectedEndDate?: Date | string | null
  actualEndDate?: Date | string | null
  dealTargetPercent?: number | null
  teamLeaderId?: string | null
  allowedTaskTrackers?: TaskTracker[]
}

/**
 * Query parameters for filtering and paginating a list of projects
 */
export interface IProjectListQuery {
  page?: number
  limit?: number
  search?: string
  status?: ProjectStatus
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

/**
 * Standard Paginated Response envelope for Project list requests
 */
export interface IPaginatedProjectsDto {
  data: IProject[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

/**
 * Repository interface for managing Project database transactions
 */
export interface IProjectRepository {
  findById(id: string): Promise<IProject | null>
  findByName(name: string): Promise<IProject | null>
  listProjects(
    query: IProjectListQuery,
    userId: string,
    isAdminOrGM: boolean,
  ): Promise<IPaginatedProjectsDto>
  createProject(data: ICreateProjectDto & { createdById: string }): Promise<IProject>
  updateProject(id: string, data: IUpdateProjectDto): Promise<IProject | null>
  deleteProject(id: string): Promise<boolean>
  /** PT: hourlyRate + workMode stored per project membership (not on Employee). */
  addMember(
    projectId: string,
    employeeId: string,
    options?: { hourlyRate?: number | null; workMode?: string; roleId?: string | null },
  ): Promise<boolean>
  removeMember(projectId: string, employeeId: string): Promise<boolean>
  isMember(projectId: string, employeeId: string): Promise<boolean>
  getMember(
    projectId: string,
    employeeId: string,
  ): Promise<{ hourlyRate: number | null; workMode: string; roleId: string | null } | null>
  getMembers(projectId: string): Promise<IProjectMemberDto[]>
  getGanttData(projectId: string): Promise<IGanttDataDto>
  /** Onsite PT only — AttendanceService uses this to allow GPS check-in. */
  hasActiveOnsiteMembership(employeeId: string): Promise<boolean>
  updateMember(
    projectId: string,
    employeeId: string,
    data: { hourlyRate?: number | null; workMode?: string; roleId?: string | null },
  ): Promise<boolean>
}

/** Projected active project member row including optional employee and role metadata. */
export interface IProjectMemberDto {
  id: string
  projectId: string
  employeeId: string
  hourlyRate: number | null
  workMode: string
  roleId: string | null
  role: ProjectRole | null
  joinedAt: Date
  removedAt: Date | null
  employee?: {
    id: string
    fullName: string
    email: string
    position: string | null
  }
}

export interface IGanttMemberDto {
  id: string
  fullName: string
  email: string
  position: string | null
}

export interface IGanttLeaveDayDto {
  id: string
  employeeId: string
  startDate: Date
  endDate: Date
  reason: string | null
}

export interface IGanttDataDto {
  tasks: ITask[]
  members: IGanttMemberDto[]
  leaveDays: IGanttLeaveDayDto[]
}

/**
 * Service interface implementing Project management business logic
 */
export interface IProjectService {
  getProject(id: string, userId: string): Promise<IProject | null>
  listProjects(query: IProjectListQuery, userId: string): Promise<IPaginatedProjectsDto>
  createProject(data: ICreateProjectDto, userId: string): Promise<IProject>
  updateProject(id: string, data: IUpdateProjectDto, userId: string): Promise<IProject | null>
  deleteProject(id: string, userId: string): Promise<boolean>
  addMember(
    projectId: string,
    employeeId: string,
    userId: string,
    options?: { hourlyRate?: number | null; workMode?: string; roleId?: string | null },
  ): Promise<boolean>
  removeMember(projectId: string, employeeId: string, userId: string): Promise<boolean>
  getMembers(projectId: string, userId: string): Promise<IProjectMemberDto[]>
  getGanttData(projectId: string, userId: string): Promise<IGanttDataDto>
  updateMember(
    projectId: string,
    employeeId: string,
    userId: string,
    data: { hourlyRate?: number | null; workMode?: string; roleId?: string | null },
  ): Promise<boolean>
}
