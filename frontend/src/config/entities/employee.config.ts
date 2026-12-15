export const ROLE = {
  ADMIN: "admin",
  HR_MANAGER: "hr_manager",
  GENERAL_MANAGER: "general_manager",
  TEAM_LEADER: "team_leader",
  EMPLOYEE: "employee",
} as const

export const EMPLOYEE_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  ON_LEAVE: "ON_LEAVE",
  TERMINATED: "TERMINATED",
} as const

export const EMPLOYEE_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACTOR", "INTERN"] as const
export type IEmployeeType = (typeof EMPLOYEE_TYPES)[number]

export const WORK_SCHEDULE_TYPES = ["FULL_TIME", "PART_TIME"] as const
export type IWorkScheduleType = (typeof WORK_SCHEDULE_TYPES)[number]

/** Employment category options in HR forms (excludes legacy part_time). */
export const EMPLOYMENT_CATEGORY_TYPES = ["FULL_TIME", "CONTRACTOR", "INTERN"] as const
export type IEmploymentCategoryType = (typeof EMPLOYMENT_CATEGORY_TYPES)[number]

/**
 * Contract type keys — values must match backend/Prisma EmployeeType exactly.
 * PART_TIME (legacy): use workScheduleType for schedule-based logic.
 */
export const EMPLOYEE_TYPE = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  CONTRACTOR: "CONTRACTOR",
  INTERN: "INTERN",
} as const

export const WORK_SCHEDULE_TYPE = {
  FULL_TIME: "FULL_TIME",
  /** Drives PT availability nav and shift-assignment flows (not legacy employeeType). */
  PART_TIME: "PART_TIME",
} as const

export const EMPLOYEE_STATUSES = [
  EMPLOYEE_STATUS.ACTIVE,
  EMPLOYEE_STATUS.INACTIVE,
  EMPLOYEE_STATUS.ON_LEAVE,
  EMPLOYEE_STATUS.TERMINATED,
] as const
export type IEmployeeStatus = (typeof EMPLOYEE_STATUSES)[number]

export const EMPLOYEE_ROLES = [
  ROLE.EMPLOYEE,
  ROLE.TEAM_LEADER,
  ROLE.HR_MANAGER,
  ROLE.GENERAL_MANAGER,
  ROLE.ADMIN,
] as const
export type IEmployeeRole = (typeof EMPLOYEE_ROLES)[number]

export const ROLE_LABELS: Record<string, string> = {
  [ROLE.ADMIN]: "Quản trị viên",
  [ROLE.GENERAL_MANAGER]: "Tổng quản lý",
  [ROLE.HR_MANAGER]: "Quản lý nhân sự",
  [ROLE.TEAM_LEADER]: "Trưởng nhóm",
  [ROLE.EMPLOYEE]: "Nhân viên",
} as const

export const EMPLOYEE_STATUS_LABELS: Record<string, string> = {
  [EMPLOYEE_STATUS.ACTIVE]: "Đang làm việc",
  [EMPLOYEE_STATUS.INACTIVE]: "Tạm nghỉ",
  [EMPLOYEE_STATUS.ON_LEAVE]: "Nghỉ phép",
  [EMPLOYEE_STATUS.TERMINATED]: "Đã nghỉ việc",
} as const

export const EMPLOYEE_TYPE_LABELS: Record<IEmployeeType, string> = {
  [EMPLOYEE_TYPE.FULL_TIME]: "Chính thức",
  [EMPLOYEE_TYPE.PART_TIME]: "Bán thời gian",
  [EMPLOYEE_TYPE.CONTRACTOR]: "Hợp đồng",
  [EMPLOYEE_TYPE.INTERN]: "Thực tập",
} as const

export const WORK_SCHEDULE_TYPE_LABELS: Record<IWorkScheduleType, string> = {
  FULL_TIME: "Toàn thời gian",
  PART_TIME: "Bán thời gian",
} as const

export const EMPLOYEE_STATUS_VARIANTS: Record<
  string,
  "success" | "danger" | "warning" | "neutral"
> = {
  [EMPLOYEE_STATUS.ACTIVE]: "success",
  [EMPLOYEE_STATUS.INACTIVE]: "neutral",
  [EMPLOYEE_STATUS.ON_LEAVE]: "warning",
  [EMPLOYEE_STATUS.TERMINATED]: "danger",
} as const

export function getWorkScheduleTypeLabel(type: IWorkScheduleType): string {
  return type === WORK_SCHEDULE_TYPE.FULL_TIME
    ? WORK_SCHEDULE_TYPE_LABELS.FULL_TIME
    : WORK_SCHEDULE_TYPE_LABELS.PART_TIME
}

export function getEmployeeTypeLabel(type: IEmployeeType): string {
  switch (type) {
    case EMPLOYEE_TYPE.FULL_TIME:
      return EMPLOYEE_TYPE_LABELS[EMPLOYEE_TYPE.FULL_TIME]
    case EMPLOYEE_TYPE.PART_TIME:
      return EMPLOYEE_TYPE_LABELS[EMPLOYEE_TYPE.PART_TIME]
    case EMPLOYEE_TYPE.CONTRACTOR:
      return EMPLOYEE_TYPE_LABELS[EMPLOYEE_TYPE.CONTRACTOR]
    case EMPLOYEE_TYPE.INTERN:
      return EMPLOYEE_TYPE_LABELS[EMPLOYEE_TYPE.INTERN]
  }
}

export function getEmployeeStatusLabel(status: IEmployeeStatus): string {
  switch (status) {
    case EMPLOYEE_STATUS.ACTIVE:
      return EMPLOYEE_STATUS_LABELS[EMPLOYEE_STATUS.ACTIVE]
    case EMPLOYEE_STATUS.INACTIVE:
      return EMPLOYEE_STATUS_LABELS[EMPLOYEE_STATUS.INACTIVE]
    case EMPLOYEE_STATUS.ON_LEAVE:
      return EMPLOYEE_STATUS_LABELS[EMPLOYEE_STATUS.ON_LEAVE]
    case EMPLOYEE_STATUS.TERMINATED:
      return EMPLOYEE_STATUS_LABELS[EMPLOYEE_STATUS.TERMINATED]
  }
}

export function getEmployeeStatusVariant(
  status: IEmployeeStatus,
): "success" | "danger" | "warning" | "neutral" {
  switch (status) {
    case EMPLOYEE_STATUS.ACTIVE:
      return EMPLOYEE_STATUS_VARIANTS[EMPLOYEE_STATUS.ACTIVE]
    case EMPLOYEE_STATUS.INACTIVE:
      return EMPLOYEE_STATUS_VARIANTS[EMPLOYEE_STATUS.INACTIVE]
    case EMPLOYEE_STATUS.ON_LEAVE:
      return EMPLOYEE_STATUS_VARIANTS[EMPLOYEE_STATUS.ON_LEAVE]
    case EMPLOYEE_STATUS.TERMINATED:
      return EMPLOYEE_STATUS_VARIANTS[EMPLOYEE_STATUS.TERMINATED]
  }
}

const ROLE_LABEL_MAP = new Map<string, string>(Object.entries(ROLE_LABELS))

export function getRoleLabel(role: string): string {
  return ROLE_LABEL_MAP.get(role) ?? role
}

/** Tab id for filtering employees by part-time work schedule. */
export const EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME = "schedule_part_time" as const
