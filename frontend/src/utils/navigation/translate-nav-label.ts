import { ROUTES } from "@/config/routes.config"
import type { INavItem, ISubsystemConfig, SubsystemId } from "@/config/subsystem.config"
import { i18n } from "@/i18n"

const SUBSYSTEM_NAME_KEY_MAP = new Map<SubsystemId, string>([
  ["dashboard", "navigation:subsystems.dashboard.name"],
  ["hrm", "navigation:subsystems.hrm.name"],
  ["application", "navigation:subsystems.application.name"],
  ["attendance", "navigation:subsystems.attendance.name"],
  ["payroll", "navigation:subsystems.payroll.name"],
  ["recruitment", "navigation:subsystems.recruitment.name"],
  ["project", "navigation:subsystems.project.name"],
  ["settings", "navigation:subsystems.settings.name"],
  ["chat", "navigation:subsystems.chat.name"],
])

const NAV_PATH_KEY_MAP = new Map<string, string>([
  [ROUTES.DASHBOARD, "navigation:items.dashboardOverview"],
  [ROUTES.HRM.EMPLOYEES, "navigation:items.hrmEmployees"],
  [ROUTES.HRM.CONTRACTS, "navigation:items.hrmContracts"],
  [ROUTES.HRM.INSURANCE, "navigation:items.hrmInsurance"],
  [ROUTES.HRM.ACTIVITY_LOGS, "navigation:items.hrmActivityLogs"],
  [ROUTES.HRM.DASHBOARD, "navigation:items.hrmSecurityDashboard"],
  [ROUTES.APPLICATION.MY_APPLICATIONS, "navigation:items.appMyApplications"],
  [ROUTES.APPLICATION.LEAVES, "navigation:items.appLeaves"],
  [ROUTES.APPLICATION.MANAGE, "navigation:items.appManage"],
  [ROUTES.APPLICATION.ALL, "navigation:items.appAll"],
  [ROUTES.ATTENDANCE.MY_SCHEDULE, "navigation:items.attMySchedule"],
  [ROUTES.ATTENDANCE.MY_AVAILABILITY, "navigation:items.attMyAvailability"],
  [ROUTES.ATTENDANCE.DASHBOARD, "navigation:items.attDashboard"],
  [ROUTES.ATTENDANCE.SUMMARY, "navigation:items.attSummary"],
  [ROUTES.ATTENDANCE.WORK_SCHEDULES, "navigation:items.attWorkSchedules"],
  [ROUTES.ATTENDANCE.PART_TIME_AVAILABILITY, "navigation:items.attPartTimeAvailability"],
  [ROUTES.ATTENDANCE.WEEKLY_SCHEDULES, "navigation:items.attWeeklySchedules"],
  [ROUTES.ATTENDANCE.WEEKLY_SCHEDULE_CONFIG, "navigation:items.attWeeklyScheduleConfig"],
  [ROUTES.ATTENDANCE.SHIFTS, "navigation:items.attShifts"],
  [ROUTES.ATTENDANCE.LEAVE_BALANCES, "navigation:items.attLeaveBalances"],
  [ROUTES.ATTENDANCE.LEAVE_POLICY, "navigation:items.attLeavePolicy"],
  [ROUTES.ATTENDANCE.HOLIDAYS, "navigation:items.attHolidays"],
  [ROUTES.PAYROLL.LIST, "navigation:items.payrollList"],
  [ROUTES.PAYROLL.SALARY_COMPONENTS, "navigation:items.payrollComponents"],
  [ROUTES.PAYROLL.SALARY_VARIABLES, "navigation:items.payrollVariables"],
  [ROUTES.PAYROLL.PAYSLIP_TEMPLATES, "navigation:items.payrollTemplates"],
  [ROUTES.PAYROLL.CYCLE, "navigation:items.payrollCycle"],
  [ROUTES.PAYROLL.EMPLOYEE_SALARY, "navigation:items.payrollEmployeeSalary"],
  [ROUTES.PAYROLL.MY_PAYSLIPS, "navigation:items.payrollMyPayslips"],
  [ROUTES.RECRUITMENT.DASHBOARD, "navigation:items.recruitmentDashboard"],
  [ROUTES.RECRUITMENT.REQUISITIONS, "navigation:items.recruitmentRequisitions"],
  [ROUTES.RECRUITMENT.CANDIDATES, "navigation:items.recruitmentCandidates"],
  [ROUTES.RECRUITMENT.MY_INTERVIEWS, "navigation:items.recruitmentMyInterviews"],
  [ROUTES.RECRUITMENT.OAUTH_ACCOUNTS, "navigation:items.recruitmentOAuthAccounts"],
  [ROUTES.RECRUITMENT.APPLICANT_INTAKE, "navigation:items.recruitmentIntake"],
  [ROUTES.PROJECT.MY_PROJECTS, "navigation:items.projectMyProjects"],
  [ROUTES.PROJECT.LIST, "navigation:items.projectList"],
  [ROUTES.PROJECT.CAPACITY_BOARD, "navigation:items.projectCapacityBoard"],
  [ROUTES.SETTINGS.ROLES, "navigation:items.settingsRoles"],
  [ROUTES.SETTINGS.ROLE_PERMISSIONS, "navigation:items.settingsRolePermissions"],
  [ROUTES.SETTINGS.PERMISSIONS, "navigation:items.settingsPermissions"],
  [ROUTES.CHAT.BASE, "navigation:items.chatInbox"],
])

/**
 * Resolves the localized display name for a subsystem configuration in the active locale.
 *
 * @param subsystem - Subsystem metadata entry.
 * @returns Translated subsystem name, falling back to `subsystem.name`.
 */
export function getLocalizedSubsystemName(
  subsystem: Pick<ISubsystemConfig, "id" | "name">,
): string {
  const key = SUBSYSTEM_NAME_KEY_MAP.get(subsystem.id)
  if (!key) return subsystem.name
  return i18n.t(key as never, { defaultValue: subsystem.name }) as string
}

/**
 * Resolves the localized display label for a sidebar navigation item in the active locale.
 *
 * @param item - Navigation item containing route path and fallback label.
 * @returns Translated menu item label, falling back to `item.name`.
 */
export function getLocalizedNavItemName(item: Pick<INavItem, "path" | "name">): string {
  const key = NAV_PATH_KEY_MAP.get(item.path)
  if (!key) return item.name
  return i18n.t(key as never, { defaultValue: item.name }) as string
}
