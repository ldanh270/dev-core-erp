import {
  IApplicationStatus,
  IApplicationType,
  IAttendanceMatrixView,
  IAttendancePunchDirection,
  IAttendancePunchIssue,
  IAttendancePunchSource,
  IAttendanceStatus,
  ICheckInVarianceStatus,
  IHolidayType,
  IRegimeType,
} from "@/configs/entities/attendance.config.ts"
import type { ILeaveSession } from "@/configs/entities/leave.config.ts"

import type {
  Application,
  ApplicationForgotCardDetail,
  ApplicationShiftSwapDetail,
  HolidayCalendar,
  Prisma,
} from "@prisma/client"

export interface IApplicationEntity extends Application {
  shiftSwapDetail?: ApplicationShiftSwapDetail | null
  forgotCardDetail?: ApplicationForgotCardDetail | null
}

// Re-export for consumers that import from this module
export type {
  IApplicationStatus,
  IApplicationType,
  IAttendancePunchDirection,
  IAttendancePunchIssue,
  IAttendancePunchSource,
  IAttendanceStatus,
  IHolidayType,
  ILeaveSession,
  IRegimeType,
}

export interface IGpsScanDTO {
  lat: number
  lng: number
}

// ATTENDANCE RECORD
export interface ICheckInDTO {
  employeeId: string
  location: IGpsScanDTO
}

export interface ICheckOutDTO {
  employeeId: string
  location: IGpsScanDTO
}

export interface IAttendanceRecordQueryDTO {
  startDate?: string
  endDate?: string
  employeeId?: string
  /** Bulk filter — preferred over looping single employeeId for scoring. */
  employeeIds?: string[]
  status?: IAttendanceStatus
}

/** Filters and anchors a workforce matrix request to one calendar period. */
export interface IAttendanceMatrixQueryDTO {
  view: IAttendanceMatrixView
  anchor: string
  search?: string
}

/** One scheduled attendance occurrence inside a matrix day. */
export interface IAttendanceMatrixShiftDTO {
  id: string
  shiftName?: string
  scheduledStart?: number
  checkInAt?: string
  checkOutAt?: string
  checkInVarianceMinutes?: number
  status: ICheckInVarianceStatus
}

/** Attendance occurrences grouped by ISO calendar date. */
export interface IAttendanceMatrixDayDTO {
  date: string
  shifts: IAttendanceMatrixShiftDTO[]
}

/** Employee identity and day cells returned to the matrix UI. */
export interface IAttendanceMatrixEmployeeDTO {
  employeeId: string
  employeeCode: string
  fullName: string
  email?: string
  position?: string
  days: IAttendanceMatrixDayDTO[]
}

/** Minimal employee projection required to build empty matrix rows. */
export interface IAttendanceMatrixEmployeeProfileDTO {
  id: string
  employeeCode?: string | null
  username: string
  fullName: string
  email: string
  position: string | null
}

/** Complete workforce matrix response for one week or month. */
export interface IAttendanceMatrixDTO {
  view: IAttendanceMatrixView
  rangeStart: string
  rangeEnd: string
  employees: IAttendanceMatrixEmployeeDTO[]
}

// APPLICATION DETAIL DTOs

export interface ILeaveDetailDTO {
  regimeType: IRegimeType
  session?: ILeaveSession
  startMinute?: number | null
  endMinute?: number | null
  documentUrl?: string
}

export interface IOvertimeDetailDTO {
  employeeShiftId: string
}

export interface IWorkFromHomeDetailDTO {
  employeeShiftId: string
}

export interface IShiftSwapDetailDTO {
  employeeShiftId: string // EmployeeShift to swap away
  workingShiftId?: string // Target WorkingShift type (optional)
  swapWithEmployeeId?: string // Specific employee to swap with (optional)
  swapWithShiftId?: string // Specific EmployeeShift of that employee (optional)
}

export interface IBusinessTripDetailDTO {
  location: string
  purpose?: string
  budget?: number
}

export interface ILateEarlyDetailDTO {
  employeeShiftId: string
  durationMinutes: number
  isLate: boolean // true = late arrival, false = early leave
}

export interface IRegimeDetailDTO {
  regimeCategoryId: string
  lateMinutes?: number
  earlyMinutes?: number
  documentUrl?: string | null
}

export interface IForgotCardDetailDTO {
  employeeShiftId: string
  checkInAt?: string | Date | null
  checkOutAt?: string | Date | null
  documentUrl?: string | null
}

// BASE APPLICATION FIELDS

interface IBaseApplicationDTO {
  employeeId: string
  startDate: string | Date
  endDate?: string | Date
  reason?: string
  note?: string
  assignedToId?: string
}

// DISCRIMINATED UNION SUBMIT DTO

export type ISubmitApplicationDTO =
  | (IBaseApplicationDTO & { type: "LEAVE"; detail: ILeaveDetailDTO })
  | (IBaseApplicationDTO & { type: "OVERTIME"; detail: IOvertimeDetailDTO })
  | (IBaseApplicationDTO & { type: "WORK_FROM_HOME"; detail: IWorkFromHomeDetailDTO })
  | (IBaseApplicationDTO & { type: "SHIFT_SWAP"; detail: IShiftSwapDetailDTO })
  | (IBaseApplicationDTO & { type: "BUSINESS_TRIP"; detail: IBusinessTripDetailDTO })
  | (IBaseApplicationDTO & { type: "LATE_EARLY"; detail: ILateEarlyDetailDTO })
  | (IBaseApplicationDTO & { type: "REGIME"; detail: IRegimeDetailDTO })
  | (IBaseApplicationDTO & { type: "RESIGNATION"; detail: Record<string, unknown> })
  | (IBaseApplicationDTO & { type: "FORGOT_CARD"; detail: IForgotCardDetailDTO })
  | (IBaseApplicationDTO & {
      type: "RECRUITMENT"
      detail: { positionId?: string; positionName: string; quantity: number; requirements?: string }
    })

export interface IApproveApplicationDTO {
  status: IApplicationStatus
}

// QUERY DTOs

export interface IListApplicationsQueryDTO {
  page?: number
  pageSize?: number
  type?: IApplicationType
  status?: IApplicationStatus
  employeeId?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface IApplicationListItemDTO {
  id: string
  employeeId: string
  type: Application["type"]
  status: Application["status"]
  createdAt: Date
  employee: { id: string; fullName: string }
  assignedTo: { id: string; fullName: string } | null
  approvedBy: { id: string; fullName: string } | null
  revokeStatus?: "PENDING" | "APPROVED" | "REJECTED" | null
  revokeReason?: string | null
}

export interface IApplicationStatusStatsDTO {
  pending: number
  approved: number
  rejected: number
  cancelled: number
  total: number
}

export interface IApplicationListResultDTO {
  data: IApplicationListItemDTO[]
  total: number
  stats: IApplicationStatusStatsDTO
}

export interface IListHolidaysQueryDTO {
  startDate?: string | Date
  endDate?: string | Date
  year?: number
}

export interface ICreateHolidayDTO {
  name: string
  date?: string | Date
  startDate?: string | Date
  endDate?: string | Date
  type: IHolidayType
  scope?: "ALL" | "POSITION" | "EMPLOYEES"
  positionId?: string
  employeeIds?: string[]
}

export interface IUpdateHolidayDTO {
  name?: string
  date?: string | Date
  type?: IHolidayType
}

export interface IHolidayCalendarDTO {
  id: string
  name: string
  date: Date
  type: IHolidayType
  scope: string
  positionId: string | null
  batchId: string | null
  createdById: string
  createdAt: Date
  updatedAt: Date
  position: { id: string; name: string; code: string } | null
  assignees: Array<{
    employeeId: string
    employee: { id: string; fullName: string; email: string }
  }>
}

// REPOSITORY INTERFACES
export interface IAttendancePunchDTO {
  id: string
  employeeId: string
  punchedAt: Date | string
  lat?: number | null
  lng?: number | null
  source: IAttendancePunchSource
  employeeShiftId?: string | null
  direction?: IAttendancePunchDirection | null
  applicationId?: string | null
  createdAt?: Date | string
}

export interface IAttendanceScanResultDTO {
  punch: IAttendancePunchDTO
  resolvedAction: IAttendancePunchDirection | null
  /** Primary attendance record matching the region containing the punch (if any). */
  record: IAttendanceRecordDTO | null
  /** All attendance records recomputed for the affected window. */
  records: IAttendanceRecordDTO[]
}

export interface IAttendanceMetricsDTO {
  status?: IAttendanceStatus
  punchIssue?: IAttendancePunchIssue
  lateMinutes?: number
  earlyLeaveMinutes?: number
  overtimeMinutes?: number
  totalWorkMinutes?: number
}

export interface IRealShiftDTO {
  id: string
  employeeId: string
  attendanceRecordId: string
  date: Date | string
  actualStartTime: number
  actualEndTime?: number | null
  isMatched: boolean
  isPaidLeave?: boolean
  isUnpaidLeave?: boolean
  leaveWorkDayValue?: Prisma.Decimal | number | null
  leaveStartMinute?: number | null
  leaveEndMinute?: number | null
}

export interface IRealShiftUpsertDTO {
  actualEndTime?: number | null
  isMatched?: boolean
}

export interface IAttendanceShiftDTO {
  id?: string
  name?: string
  startTime: number
  endTime: number
  /** Optional unpaid break, represented as minutes from local midnight. */
  breakStartTime?: number | null
  breakEndTime?: number | null
  workDayValue?: Prisma.Decimal | number | null
  gpsLat?: number | null
  gpsLng?: number | null
  gpsRadiusMeters?: number | null
  /** When false, GPS geofencing is explicitly opted out for this shift. */
  requireGps?: boolean
  /** IANA timezone identifier resolved for this shift's location. */
  timezone?: string
  isActive?: boolean
}

export interface IAttendanceScheduleDayDTO {
  dayOfWeek: number
  weekIndex?: number
  shiftId?: string | null
  shift?: IAttendanceShiftDTO | null
}

export interface IAttendanceScheduleDTO {
  validFrom?: Date | string
  cycleWeeks?: number | null
  days?: IAttendanceScheduleDayDTO[]
  workingShiftId?: string | null
}

export interface IAttendanceEmployeeShiftDTO {
  id: string
  shiftId: string
  shift?: IAttendanceShiftDTO | null
}

export interface IAttendanceEmployeeDTO {
  fullName?: string | null
  email?: string | null
}

export interface IAttendanceRecordDTO {
  id: string
  employeeId: string
  employeeShiftId: string
  date: Date | string
  checkInAt?: Date | string | null
  checkInLat?: number | null
  checkInLng?: number | null
  checkOutAt?: Date | string | null
  checkOutLat?: number | null
  checkOutLng?: number | null
  status: IAttendanceStatus
  punchIssue?: IAttendancePunchIssue
  lateMinutes: number
  earlyLeaveMinutes: number
  overtimeMinutes: number
  totalWorkMinutes: number
  /** Display-only sum of regular in-shift minutes + approved overtime minutes. */
  totalPaidMinutes?: number
  note?: string | null
  employee?: IAttendanceEmployeeDTO | null
  employeeShift?: IAttendanceEmployeeShiftDTO | null
  realShift?: IRealShiftDTO | null
}

export interface IAttendanceReconcileUpsertDTO {
  employeeId: string
  employeeShiftId: string
  date: Date
  checkInAt: Date | null
  checkInLat: number | null
  checkInLng: number | null
  checkOutAt: Date | null
  checkOutLat: number | null
  checkOutLng: number | null
  status: IAttendanceStatus
  punchIssue: IAttendancePunchIssue
  lateMinutes: number
  earlyLeaveMinutes: number
  overtimeMinutes: number
  totalWorkMinutes: number
  realShift?: {
    actualStartTime: number
    actualEndTime: number | null
    isMatched: boolean
  } | null
}

/**
 * Repository for immutable raw attendance punch events.
 */
export interface IAttendancePunchRepository {
  create(data: {
    employeeId: string
    punchedAt: Date
    lat?: number | null
    lng?: number | null
    source?: IAttendancePunchSource
    employeeShiftId?: string | null
    direction?: IAttendancePunchDirection | null
    applicationId?: string | null
  }): Promise<IAttendancePunchDTO>
  findLatestByEmployee(employeeId: string): Promise<IAttendancePunchDTO | null>
  listByEmployeeBetween(
    employeeId: string,
    startInclusive: Date,
    endExclusive: Date,
  ): Promise<IAttendancePunchDTO[]>
}

/**
 * Repository for managing attendance records.
 */
export interface IAttendanceRepository {
  /** Upserts a reconciled attendance record and matching RealShift from raw punches. */
  upsertReconciledRecord(data: IAttendanceReconcileUpsertDTO): Promise<IAttendanceRecordDTO>
  /** Finds record by employee and date. */
  findByEmployeeAndDate(
    employeeId: string,
    date: string | Date,
  ): Promise<IAttendanceRecordDTO | null>
  /** Finds record by employeeShiftId. */
  findByEmployeeShiftId?(employeeShiftId: string): Promise<IAttendanceRecordDTO | null>
  /** Queries records with filters. */
  queryRecords(query: IAttendanceRecordQueryDTO): Promise<IAttendanceRecordDTO[]>
  /** Returns true when an approved WORK_FROM_HOME application exists for the shift. */
  hasApprovedWorkFromHomeForShift?(employeeShiftId: string): Promise<boolean>
}

/**
 * Repository for managing applications (leave, OT, etc.).
 */
export interface IApplicationRepository {
  /** Submits a new application. */
  submit(data: ISubmitApplicationDTO): Promise<IApplicationEntity>
  /** Submits multiple applications in a transaction. */
  submitBulk(data: ISubmitApplicationDTO[]): Promise<IApplicationEntity[]>
  findById(id: string): Promise<IApplicationEntity | null>
  findByEmployee(
    employeeId: string,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO>
  findAll(query: IListApplicationsQueryDTO): Promise<IApplicationListResultDTO>
  findApprovals(
    approverId: string,
    managedEmployeeIds: string[],
    isGlobalApprover: boolean,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO>
  cancel(id: string, employeeId: string): Promise<IApplicationEntity | null>
  /** Approves an application (sets status=approved). */
  approve(id: string, approvedBy: string): Promise<IApplicationEntity | null>
  /** Rejects an application with a mandatory reason. */
  reject(id: string, rejectedBy: string, rejectReason: string): Promise<IApplicationEntity | null>
  /** Partner confirms (agree) a shift_swap application (partner_pending → pending). */
  partnerConfirm(id: string, partnerId: string): Promise<IApplicationEntity | null>
  /** Partner rejects a shift_swap application (partner_pending → rejected). */
  partnerReject(
    id: string,
    partnerId: string,
    rejectReason: string,
  ): Promise<IApplicationEntity | null>
  checkLeaveOverlap(
    employeeId: string,
    startDate: string | Date,
    endDate: string | Date,
    excludeId?: string,
  ): Promise<boolean>
  findLeaveOverlappingEmployees?(
    employeeIds: string[],
    startDate: string | Date,
    endDate: string | Date,
  ): Promise<Set<string>>
  submitLeaveWithAllocations?(
    data: ISubmitApplicationDTO,
    allocations: Array<{ year: number; days: number }>,
    options: {
      requireBalanceCheck: boolean
      baseQuotaByYear: Map<number, { baseQuotaDays: number; carryOverDays: number }>
    },
  ): Promise<IApplicationEntity>
  submitBulkWithLeaveAllocations?(
    items: Array<{
      data: ISubmitApplicationDTO
      allocations?: Array<{ year: number; days: number }>
      requireBalanceCheck?: boolean
    }>,
    baseQuotaByEmpYear: Map<string, { baseQuotaDays: number; carryOverDays: number }>,
  ): Promise<IApplicationEntity[]>
  requestLeaveRevoke?(
    id: string,
    requestedById: string,
    reason: string,
  ): Promise<IApplicationEntity | null>
  approveLeaveRevoke?(id: string, reviewerId: string): Promise<IApplicationEntity | null>
  rejectLeaveRevoke?(
    id: string,
    reviewerId: string,
    rejectReason: string,
  ): Promise<IApplicationEntity | null>
}

/**
 * Repository for managing holiday information.
 */
export interface IHolidayRepository {
  /** Lists holiday records. */
  listHolidays(query?: IListHolidaysQueryDTO): Promise<IHolidayCalendarDTO[]>
  /** Creates holiday day rows for a date range + scope. */
  createHolidayRange(data: ICreateHolidayDTO, createdById: string): Promise<IHolidayCalendarDTO[]>
  /** Updates a holiday record. */
  updateHoliday(id: string, data: IUpdateHolidayDTO): Promise<IHolidayCalendarDTO>
  /** Deletes a holiday record (and batch siblings when batchId set). */
  deleteHoliday(id: string, deleteBatch?: boolean): Promise<void>
  /** Checks if a specific date is a holiday (all-scope, or matching employee scope when employeeId is provided). */
  checkIsHoliday(date: string | Date, employeeId?: string): Promise<boolean>
  /** Checks whether an active (non-deleted) position exists by ID. */
  positionExists(positionId: string): Promise<boolean>
  /** Counts active/on-leave employees matching the provided unique IDs. */
  countAssignableEmployees(employeeIds: string[]): Promise<number>
}

/**
 * Service for attendance operations.
 */
export interface IAttendanceService {
  /** Records a raw fingerprint/scanner punch and reconciles affected shift records. */
  scan(
    employeeId: string,
    location: IGpsScanDTO,
    createdById: string,
    punchedAt?: Date,
  ): Promise<IAttendanceScanResultDTO>
  /** Queries attendance records. */
  getAttendanceRecords(query: IAttendanceRecordQueryDTO): Promise<IAttendanceRecordDTO[]>
  getAttendanceMatrix(query: IAttendanceMatrixQueryDTO): Promise<IAttendanceMatrixDTO>
}

/**
 * Service for application processing.
 */
export interface IApplicationService {
  /** Submits an application. */
  submitApplication(data: ISubmitApplicationDTO): Promise<unknown>
  /** Submits multiple applications in bulk. */
  submitBulkApplications(data: ISubmitApplicationDTO[]): Promise<unknown[]>
  cancelApplication(id: string, requesterId: string): Promise<unknown>
  getApplicationById(id: string, requester?: { empId: string }): Promise<unknown>
  listApplications(query: IListApplicationsQueryDTO): Promise<IApplicationListResultDTO>
  getApprovalsList(
    approverId: string,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO>
  getEmployeeApplications(
    employeeId: string,
    query: IListApplicationsQueryDTO,
    requester?: { empId: string },
  ): Promise<IApplicationListResultDTO>
  /** Approves a pending application. */
  approveApplication(id: string, processorId: string): Promise<unknown>
  /** Rejects a pending application with a mandatory reason. */
  rejectApplication(id: string, processorId: string, rejectReason: string): Promise<unknown>
  /** Partner confirms a shift swap (partner_pending → pending). */
  confirmSwapPartner(id: string, partnerId: string): Promise<unknown>
  /** Partner rejects a shift swap (partner_pending → rejected). */
  rejectSwapPartner(id: string, partnerId: string, rejectReason: string): Promise<unknown>
  /** Submits a revocation request for an approved leave application. */
  requestLeaveRevoke(id: string, requesterId: string, reason: string): Promise<unknown>
  /** Approves a pending leave revocation request, refunding usedDays and unlocking attendance. */
  approveLeaveRevoke(id: string, reviewerId: string): Promise<unknown>
  /** Rejects a pending leave revocation request, keeping the leave approved. */
  rejectLeaveRevoke(id: string, reviewerId: string, rejectReason: string): Promise<unknown>
  /** @deprecated Use approveApplication / rejectApplication instead. */
  processApplication(
    id: string,
    status: IApplicationStatus,
    processorId: string,
  ): Promise<unknown | null>
}

/**
 * Service for holiday management.
 */
export interface IHolidayService {
  /** Lists holidays. */
  listHolidays(query?: IListHolidaysQueryDTO): Promise<IHolidayCalendarDTO[]>
  /** Creates holiday day rows for a date range + scope. */
  createHoliday(data: ICreateHolidayDTO, createdById: string): Promise<IHolidayCalendarDTO[]>
  /** Updates a holiday. */
  updateHoliday(id: string, data: IUpdateHolidayDTO): Promise<IHolidayCalendarDTO>
  /** Deletes a holiday (optionally whole batch). */
  deleteHoliday(id: string, deleteBatch?: boolean): Promise<void>
  /** Checks if a date is a company-wide holiday. */
  isHoliday(date: string | Date): Promise<boolean>
}
