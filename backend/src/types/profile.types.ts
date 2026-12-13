import type { EmployeeStatus, EmployeeType, WorkScheduleType } from "./employee.types.ts"

// ─── DTOs ───────────────────────────────────────────────────────────────────

/**
 * Returned from GET /api/profile/me
 */
export interface IProfileDto {
  id: string
  fullName: string
  username: string
  email: string
  phone: string | null
  dateOfBirth: string | null // ISO date string
  nationalId: string | null
  address: string | null
  position: string | null
  positionId: string | null
  roles: string[]
  employeeType: EmployeeType
  workScheduleType: WorkScheduleType // full_time | part_time scheduling model
  status: EmployeeStatus
  startDate: string | null
  avatar: {
    url: string | null
    id: string | null
  }
  personalEmployeeId: string | null
  personalEmployee: {
    id: string
    fullName: string
    email: string
  } | null
  createdAt: string
  updatedAt: string
}

/**
 * Body for PATCH /api/profile/me
 * Only user-editable fields
 */
export interface IUpdateProfileDto {
  fullName?: string
  phone?: string
  dateOfBirth?: string // ISO date string
  nationalId?: string
  address?: string
}

export interface IUpdatePersonalEmployeeLinkDto {
  personalEmployeeId?: string | null
}

/**
 * Internal Employee document shape needed for profile operations
 */
export interface IProfileEmployeeDocument {
  id: string
  fullName: string
  username: string
  email: string
  phone: string | null
  dateOfBirth: Date | null
  nationalId: string | null
  address: string | null
  position: string | null
  positionId: string | null
  employeeType: EmployeeType
  workScheduleType: WorkScheduleType // full_time | part_time scheduling model
  status: EmployeeStatus
  startDate: Date | null
  avatarUrl: string | null
  avatarId: string | null
  createdAt: Date
  updatedAt: Date
  personalEmployeeId: string | null
  personalEmployee: {
    id: string
    fullName: string
    email: string
    status: EmployeeStatus
    deletedAt: Date | null
  } | null
}

export interface IProfileEmployeeDocumentWithPassword extends IProfileEmployeeDocument {
  passwordHash: string
}

// ─── Repository Interface ────────────────────────────────────────────────────

export interface IProfileRepository {
  findById(empId: string): Promise<IProfileEmployeeDocument | null>
  findAuthById(empId: string): Promise<IProfileEmployeeDocumentWithPassword | null>
  updateProfile(empId: string, data: IUpdateProfileDto): Promise<IProfileEmployeeDocument | null>
  updateAvatar(
    empId: string,
    avatar: { url: string; id: string },
  ): Promise<IProfileEmployeeDocument | null>
  updatePassword(empId: string, newPasswordHash: string): Promise<void>
  updatePersonalEmployeeLink(
    empId: string,
    personalEmployeeId: string | null,
  ): Promise<IProfileEmployeeDocument | null>
}

// ─── Service Interface ───────────────────────────────────────────────────────

export interface IProfileService {
  getMyProfile(empId: string): Promise<IProfileDto>
  updateMyProfile(empId: string, data: IUpdateProfileDto): Promise<IProfileDto>
  uploadAvatar(empId: string, fileBuffer: Buffer, mimeType: string): Promise<IProfileDto>
  changePassword(empId: string, oldPass: string, newPass: string): Promise<void>
  updatePersonalEmployeeLink(
    empId: string,
    data: IUpdatePersonalEmployeeLinkDto,
  ): Promise<IProfileDto>
}
