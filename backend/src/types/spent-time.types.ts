import {
  SPENT_TIME_ACTIVITIES,
  SPENT_TIME_STATUSES,
  SPENT_TIME_WORK_TIME_TYPES,
} from "@/configs/entities/project.config.ts"

/**
 * Type representing the activity of a spent time log (e.g. develop, design, test, manage)
 */
export type SpentTimeActivity = (typeof SPENT_TIME_ACTIVITIES)[number]

/**
 * Type representing the work time type of a spent time log (e.g. working_day, overtime)
 */
export type SpentTimeWorkTimeType = (typeof SPENT_TIME_WORK_TIME_TYPES)[number]

/** pending → lead review | approved → payroll | rejected → excluded from totals */
export type SpentTimeStatus = (typeof SPENT_TIME_STATUSES)[number]

/**
 * Domain model representing a SpentTime log associated with a Task and Employee
 */
export interface ISpentTime {
  id: string
  taskId: string
  employeeId: string
  date: Date
  hours: number
  comment: string | null
  activity: SpentTimeActivity
  workTimeType: SpentTimeWorkTimeType
  status: SpentTimeStatus
  approvedById: string | null
  approvedAt: Date | null
  rejectionReason: string | null
  createdAt: Date
  updatedAt: Date
  task?: {
    id: string
    title: string
    projectId: string
    estimatedTime?: number | null
    project?: {
      id: string
      name: string
    }
  }
  employee?: {
    id: string
    fullName: string
    email: string
  }
  approvedBy?: {
    id: string
    fullName: string
  } | null
}

/**
 * Data Transfer Object for creating a SpentTime log
 */
export interface ICreateSpentTimeDto {
  taskId: string
  employeeId?: string
  date: Date | string
  hours: number
  comment?: string | null
  activity: SpentTimeActivity
  workTimeType?: SpentTimeWorkTimeType
}

/**
 * Data Transfer Object for updating a SpentTime log
 */
export interface IUpdateSpentTimeDto {
  date?: Date | string
  hours?: number
  comment?: string | null
  activity?: SpentTimeActivity
  workTimeType?: SpentTimeWorkTimeType
}

/**
 * Query filters for fetching SpentTime logs
 */
export interface ISpentTimeQuery {
  taskId?: string
  employeeId?: string
  projectId?: string
  status?: SpentTimeStatus
  startDate?: string
  endDate?: string
}

/** Flat row for PayrollService: approved hours × member hourlyRate × OT multiplier per project. */
export interface IApprovedSpentTimePayrollRow {
  id: string
  employeeId: string
  projectId: string
  hours: number
  workTimeType: SpentTimeWorkTimeType
  hourlyRate: number
}

/**
 * Repository interface for managing SpentTime database transactions
 */
export interface ISpentTimeRepository {
  findById(id: string): Promise<ISpentTime | null>
  list(query: ISpentTimeQuery): Promise<ISpentTime[]>
  create(data: ICreateSpentTimeDto): Promise<ISpentTime>
  update(id: string, data: IUpdateSpentTimeDto): Promise<ISpentTime | null>
  delete(id: string): Promise<boolean>
  sumTaskHours(taskId: string, excludeId?: string): Promise<number>
  sumHoursByTaskIds?(taskIds: string[]): Promise<Map<string, number>>
  approve(id: string, approverId: string): Promise<ISpentTime | null>
  reject(id: string, approverId: string, reason: string): Promise<ISpentTime | null>
  listApprovedForPayroll(
    employeeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IApprovedSpentTimePayrollRow[]>
  listApprovedForPayrollByEmployees?(
    employeeIds: string[],
    startDate: Date,
    endDate: Date,
  ): Promise<Map<string, IApprovedSpentTimePayrollRow[]>>
}

/**
 * Service interface implementing SpentTime business logic and access checks
 */
export interface ISpentTimeService {
  getSpentTime(id: string, userId: string): Promise<ISpentTime | null>
  listSpentTimes(query: ISpentTimeQuery, userId: string): Promise<ISpentTime[]>
  createSpentTime(data: ICreateSpentTimeDto, userId: string): Promise<ISpentTime>
  updateSpentTime(id: string, data: IUpdateSpentTimeDto, userId: string): Promise<ISpentTime | null>
  deleteSpentTime(id: string, userId: string): Promise<boolean>
  approveSpentTime(id: string, userId: string): Promise<ISpentTime>
  rejectSpentTime(id: string, reason: string, userId: string): Promise<ISpentTime>
}
