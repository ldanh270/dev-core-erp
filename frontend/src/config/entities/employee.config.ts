import { i18n } from "@/i18n"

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
  get [ROLE.ADMIN](): string {
    return i18n.t("employees:directoryWizard.roles.admin")
  },
  get [ROLE.GENERAL_MANAGER](): string {
    return i18n.t("employees:directoryWizard.roles.generalManager")
  },
  get [ROLE.HR_MANAGER](): string {
    return i18n.t("employees:directoryWizard.roles.hrManager")
  },
  get [ROLE.TEAM_LEADER](): string {
    return i18n.t("employees:directoryWizard.roles.teamLeader")
  },
  get [ROLE.EMPLOYEE](): string {
    return i18n.t("employees:directoryWizard.roles.employee")
  },
}

export const EMPLOYEE_STATUS_LABELS: Record<string, string> = {
  get [EMPLOYEE_STATUS.ACTIVE](): string {
    return i18n.t("employees:directoryWizard.statuses.active")
  },
  get [EMPLOYEE_STATUS.INACTIVE](): string {
    return i18n.t("employees:directoryWizard.statuses.inactive")
  },
  get [EMPLOYEE_STATUS.ON_LEAVE](): string {
    return i18n.t("employees:directoryWizard.statuses.onLeave")
  },
  get [EMPLOYEE_STATUS.TERMINATED](): string {
    return i18n.t("employees:directoryWizard.statuses.terminated")
  },
}

export const EMPLOYEE_TYPE_LABELS: Record<IEmployeeType, string> = {
  get [EMPLOYEE_TYPE.FULL_TIME](): string {
    return i18n.t("employees:directoryWizard.employeeTypes.fullTime")
  },
  get [EMPLOYEE_TYPE.PART_TIME](): string {
    return i18n.t("employees:directoryWizard.employeeTypes.partTime")
  },
  get [EMPLOYEE_TYPE.CONTRACTOR](): string {
    return i18n.t("employees:directoryWizard.employeeTypes.contractor")
  },
  get [EMPLOYEE_TYPE.INTERN](): string {
    return i18n.t("employees:directoryWizard.employeeTypes.intern")
  },
}

export const WORK_SCHEDULE_TYPE_LABELS: Record<IWorkScheduleType, string> = {
  get FULL_TIME(): string {
    return i18n.t("employees:directoryWizard.workScheduleTypes.fullTime")
  },
  get PART_TIME(): string {
    return i18n.t("employees:directoryWizard.workScheduleTypes.partTime")
  },
}

export const EMPLOYEE_STATUS_VARIANTS: Record<
  string,
  "success" | "danger" | "warning" | "neutral"
> = {
  [EMPLOYEE_STATUS.ACTIVE]: "success",
  [EMPLOYEE_STATUS.INACTIVE]: "neutral",
  [EMPLOYEE_STATUS.ON_LEAVE]: "warning",
  [EMPLOYEE_STATUS.TERMINATED]: "danger",
} as const

/** Resolves the localized display label for a work schedule type enum value via i18n. */
export function getWorkScheduleTypeLabel(type: IWorkScheduleType): string {
  return type === WORK_SCHEDULE_TYPE.FULL_TIME
    ? WORK_SCHEDULE_TYPE_LABELS.FULL_TIME
    : WORK_SCHEDULE_TYPE_LABELS.PART_TIME
}

/** Resolves the localized display label for a employee type enum value via i18n. */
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

/** Resolves the localized display label for a employee status enum value via i18n. */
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

/** Maps a employee status enum value to its semantic badge/pill visual variant. */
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

/** Resolves the localized display label for a role enum value via i18n. */
export function getRoleLabel(role: string): string {
  switch (role) {
    case ROLE.ADMIN:
      return ROLE_LABELS[ROLE.ADMIN]
    case ROLE.GENERAL_MANAGER:
      return ROLE_LABELS[ROLE.GENERAL_MANAGER]
    case ROLE.HR_MANAGER:
      return ROLE_LABELS[ROLE.HR_MANAGER]
    case ROLE.TEAM_LEADER:
      return ROLE_LABELS[ROLE.TEAM_LEADER]
    case ROLE.EMPLOYEE:
      return ROLE_LABELS[ROLE.EMPLOYEE]
    default:
      return role
  }
}

/** Tab id for filtering employees by part-time work schedule. */
export const EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME = "schedule_part_time" as const
