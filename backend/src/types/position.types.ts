import { IApplicationType } from "./attendance.types.ts"
import { TaskTracker } from "./task.types.ts"

/**
 * Position domain entity.
 */
export interface IPosition {
  id: string
  name: string
  code: string
  description: string | null
  allowedTaskTrackers: TaskTracker[]
  allowedApplicationTypes: IApplicationType[]
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}

/**
 * Project-scoped allowed task trackers rule for a position.
 */
export interface IProjectPositionRule {
  id: string
  projectId: string
  positionId: string
  allowedTaskTrackers: TaskTracker[]
  allowedApplicationTypes: IApplicationType[]
  createdAt: Date
  updatedAt: Date
}

/**
 * DTO for creating a new position.
 */
export interface ICreatePositionDto {
  name: string
  code: string
  description?: string
  allowedTaskTrackers?: TaskTracker[]
  allowedApplicationTypes?: IApplicationType[]
}

/**
 * DTO for updating an existing position.
 */
export interface IUpdatePositionDto {
  name?: string
  code?: string
  description?: string | null
  allowedTaskTrackers?: TaskTracker[]
  allowedApplicationTypes?: IApplicationType[]
}

/**
 * DTO for setting allowed task trackers for a position in a project.
 */
export interface IProjectPositionRuleDto {
  positionId: string
  allowedTaskTrackers: TaskTracker[]
  allowedApplicationTypes: IApplicationType[]
}

/**
 * Repository interface for position data operations.
 */
export interface IPositionRepository {
  findAll(): Promise<IPosition[]>
  findById(id: string): Promise<IPosition | null>
  findByCode(code: string): Promise<IPosition | null>
  create(data: ICreatePositionDto): Promise<IPosition>
  update(id: string, data: IUpdatePositionDto): Promise<IPosition>
  delete(id: string): Promise<IPosition>

  // Project Position Rules
  findActiveProjectMemberships(
    employeeId: string,
  ): Promise<{ projectId: string; projectName: string }[]>
}

/**
 * Service interface for position business logic.
 */
export interface IPositionService {
  getAllPositions(): Promise<IPosition[]>
  getPositionById(id: string): Promise<IPosition>
  createPosition(data: ICreatePositionDto): Promise<IPosition>
  updatePosition(id: string, data: IUpdatePositionDto): Promise<IPosition>
  deletePosition(id: string): Promise<IPosition>

  // Project Position Rules
  getProjectRules(projectId: string): Promise<IProjectPositionRule[]>
  saveProjectRules(
    projectId: string,
    rules: IProjectPositionRuleDto[],
  ): Promise<IProjectPositionRule[]>
  validateTaskCreation(projectId: string, employeeId: string, tracker: TaskTracker): Promise<void>
  validateApplicationSubmission(employeeId: string, type: IApplicationType): Promise<void>
}
