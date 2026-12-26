import {
  EMPLOYEE_STATUS,
  EMPLOYEE_TYPE,
  ROLE,
  WORK_SCHEDULE_TYPE,
} from "@/config/entities/employee.config"
import type { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"

export type ProfileStatusVariant = "success" | "warning" | "neutral"
type AppTranslate = ReturnType<typeof useLocale>["t"]
type AuthEnumKey =
  | "profile.enums.status.active"
  | "profile.enums.status.inactive"
  | "profile.enums.status.onLeave"
  | "profile.enums.status.terminated"
  | "profile.enums.roles.admin"
  | "profile.enums.roles.generalManager"
  | "profile.enums.roles.hrManager"
  | "profile.enums.roles.teamLeader"
  | "profile.enums.roles.employee"
  | "profile.enums.employeeType.fullTime"
  | "profile.enums.employeeType.partTime"
  | "profile.enums.employeeType.contractor"
  | "profile.enums.employeeType.intern"
  | "profile.enums.workScheduleType.fullTime"
  | "profile.enums.workScheduleType.partTime"

const STATUS_VARIANT_MAP = new Map<string, ProfileStatusVariant>([
  [EMPLOYEE_STATUS.ACTIVE, "success"],
  [EMPLOYEE_STATUS.ON_LEAVE, "warning"],
])

const STATUS_LABEL_KEY_MAP = new Map<string, AuthEnumKey>([
  [EMPLOYEE_STATUS.ACTIVE, "profile.enums.status.active"],
  [EMPLOYEE_STATUS.INACTIVE, "profile.enums.status.inactive"],
  [EMPLOYEE_STATUS.ON_LEAVE, "profile.enums.status.onLeave"],
  [EMPLOYEE_STATUS.TERMINATED, "profile.enums.status.terminated"],
])

const ROLE_LABEL_KEY_MAP = new Map<string, AuthEnumKey>([
  [ROLE.ADMIN, "profile.enums.roles.admin"],
  [ROLE.GENERAL_MANAGER, "profile.enums.roles.generalManager"],
  [ROLE.HR_MANAGER, "profile.enums.roles.hrManager"],
  [ROLE.TEAM_LEADER, "profile.enums.roles.teamLeader"],
  [ROLE.EMPLOYEE, "profile.enums.roles.employee"],
])

const EMPLOYEE_TYPE_LABEL_KEY_MAP = new Map<string, AuthEnumKey>([
  [EMPLOYEE_TYPE.FULL_TIME, "profile.enums.employeeType.fullTime"],
  [EMPLOYEE_TYPE.PART_TIME, "profile.enums.employeeType.partTime"],
  [EMPLOYEE_TYPE.CONTRACTOR, "profile.enums.employeeType.contractor"],
  [EMPLOYEE_TYPE.INTERN, "profile.enums.employeeType.intern"],
])

const WORK_SCHEDULE_LABEL_KEY_MAP = new Map<string, AuthEnumKey>([
  [WORK_SCHEDULE_TYPE.FULL_TIME, "profile.enums.workScheduleType.fullTime"],
  [WORK_SCHEDULE_TYPE.PART_TIME, "profile.enums.workScheduleType.partTime"],
])

function resolveAuthEnumLabel(
  map: Map<string, AuthEnumKey>,
  value: string,
  t: AppTranslate,
): string {
  const key = map.get(value)
  return key ? t(key, { ns: "auth" }) : value
}

/** Resolves semantic StatusPill variant for an employee status value. */
export function getProfileStatusVariant(status: string): ProfileStatusVariant {
  return STATUS_VARIANT_MAP.get(status) ?? "neutral"
}

/** Resolves localized display label for an employee status enum value. */
export function getProfileStatusLabel(status: string, t: AppTranslate): string {
  return resolveAuthEnumLabel(STATUS_LABEL_KEY_MAP, status, t)
}

/** Resolves localized display label for a system role code. */
export function getProfileRoleLabel(role: string, t: AppTranslate): string {
  return resolveAuthEnumLabel(ROLE_LABEL_KEY_MAP, role, t)
}

/** Resolves localized display label for an employee contract type. */
export function getProfileEmployeeTypeLabel(employeeType: string, t: AppTranslate): string {
  return resolveAuthEnumLabel(EMPLOYEE_TYPE_LABEL_KEY_MAP, employeeType, t)
}

/** Resolves localized display label for a work schedule type. */
export function getProfileWorkScheduleLabel(workScheduleType: string, t: AppTranslate): string {
  return resolveAuthEnumLabel(WORK_SCHEDULE_LABEL_KEY_MAP, workScheduleType, t)
}

/** Formats an ISO date string using the active UI locale. */
export function formatProfileDate(
  value: string | null | undefined,
  locale: SupportedLocale,
  fallback: string,
): string {
  if (!value) return fallback
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  return new Date(value).toLocaleDateString(dateLocale)
}

/** Builds up to two uppercase initials from a user's full name. */
export function getProfileInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase()
}

/** Returns the compact uppercase employee code derived from the account ID. */
export function getProfileCode(id: string): string {
  return id.slice(-6).toUpperCase()
}
