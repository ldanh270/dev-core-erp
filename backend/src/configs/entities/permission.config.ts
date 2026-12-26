/** Canonical permission codes shared by route guards, seeds, and authorization services. */
export const PERMISSION_CODE = {
  // RBAC & Security
  PERMISSION_READ: "permission.read",
  PERMISSION_CREATE: "permission.create",
  PERMISSION_UPDATE: "permission.update",
  PERMISSION_DELETE: "permission.delete",
  ROLE_READ: "role.read",
  ROLE_CREATE: "role.create",
  ROLE_UPDATE: "role.update",
  ROLE_DELETE: "role.delete",
  ROLE_PERMISSION_READ: "role.permission.read",
  ROLE_PERMISSION_UPDATE: "role.permission.update",
  EMPLOYEE_ROLE_READ: "employee.role.read",
  EMPLOYEE_ROLE_UPDATE: "employee.role.update",
  SECURITY_READ: "security.read",
  SECURITY_UPDATE: "security.update",
  AUDIT_READ: "audit.read",

  // Employee & Profile
  EMPLOYEE_READ: "employee.read",
  EMPLOYEE_CREATE: "employee.create",
  EMPLOYEE_UPDATE: "employee.update",
  EMPLOYEE_DELETE: "employee.delete",
  EMPLOYEE_CONTRACT_READ: "employee.contract.read",
  EMPLOYEE_PROFILE_READ_ALL: "employee.profile.read.all",
  EMPLOYEE_PROFILE_UPDATE_ALL: "employee.profile.update.all",

  // Attendance
  ATTENDANCE_READ: "attendance.read",
  ATTENDANCE_READ_SUBORDINATES: "attendance.read.subordinates",
  ATTENDANCE_READ_ALL: "attendance.read.all",
  ATTENDANCE_CREATE: "attendance.create",
  ATTENDANCE_UPDATE: "attendance.update",
  ATTENDANCE_DELETE: "attendance.delete",
  ATTENDANCE_EXPORT: "attendance.export",
  ATTENDANCE_WEEKLY_SCHEDULE_READ: "attendance.weekly_schedule.read",

  // Leave Balance & Policy
  LEAVE_BALANCE_READ: "leave.balance.read",
  LEAVE_BALANCE_READ_SUBORDINATES: "leave.balance.read.subordinates",
  LEAVE_BALANCE_READ_ALL: "leave.balance.read.all",
  LEAVE_BALANCE_ADJUST: "leave.balance.adjust",
  LEAVE_POLICY_UPDATE: "leave.policy.update",
  LEAVE_REVOKE_APPROVE: "leave.revoke.approve",

  // Applications
  APPLICATION_READ: "application.read",
  APPLICATION_READ_SUBORDINATES: "application.read.subordinates",
  APPLICATION_READ_ALL: "application.read.all",
  APPLICATION_APPROVE: "application.approve",
  APPLICATION_APPROVE_SUBORDINATES: "application.approve.subordinates",
  APPLICATION_APPROVE_ALL: "application.approve.all",

  // Payroll
  PAYROLL_READ: "payroll.read",
  PAYROLL_READ_ALL: "payroll.read.all",
  PAYROLL_CONFIG_READ: "payroll.config.read",
  PAYROLL_SALARY_CONFIG_READ: "payroll.salary_config.read",
  PAYROLL_CREATE: "payroll.create",
  PAYROLL_UPDATE: "payroll.update",
  PAYROLL_DELETE: "payroll.delete",
  PAYROLL_APPROVE: "payroll.approve",

  // Project, Task & Spent Time
  PROJECT_READ: "project.read",
  PROJECT_READ_ALL: "project.read.all",
  PROJECT_CREATE: "project.create",
  PROJECT_UPDATE: "project.update",
  PROJECT_DELETE: "project.delete",
  PROJECT_MEMBER_MANAGE: "project.member.manage",
  PROJECT_STATUS_MANAGE: "project.status.manage",
  PROJECT_CAPACITY_FORECAST: "project.capacity.forecast",
  PROJECT_SPENT_TIME_APPROVE_ALL: "project.spent_time.approve.all",
  PROJECT_TASK_MANAGE_ALL: "project.task.manage.all",
  PROJECT_TASK_APPROVE: "project.task.approve",
  TASK_READ: "task.read",
  TASK_CREATE: "task.create",
  TASK_UPDATE: "task.update",
  TASK_DELETE: "task.delete",

  // Recruitment
  RECRUITMENT_READ: "recruitment.read",
  RECRUITMENT_CREATE: "recruitment.create",
  RECRUITMENT_UPDATE: "recruitment.update",
  RECRUITMENT_DELETE: "recruitment.delete",
  RECRUITMENT_APPROVE: "recruitment.approve",
  RECRUITMENT_REQUISITION_APPROVE: "recruitment.requisition.approve",
  RECRUITMENT_JD_READ: "recruitment.jd.read",
  RECRUITMENT_JD_CREATE: "recruitment.jd.create",
  RECRUITMENT_JD_UPDATE: "recruitment.jd.update",
  RECRUITMENT_POSTING_MANAGE: "recruitment.posting.manage",
  RECRUITMENT_INTAKE_MANAGE: "recruitment.intake.manage",
  RECRUITMENT_BGC_START: "recruitment.bgc.start",
  RECRUITMENT_BGC_COMPLETE: "recruitment.bgc.complete",
} as const

export const PERMISSION_CODES = Object.values(
  PERMISSION_CODE,
) as readonly (typeof PERMISSION_CODE)[keyof typeof PERMISSION_CODE][]

export type PermissionCode = (typeof PERMISSION_CODES)[number]

/**
 * Core governance permissions required for lockout protection (`CANNOT_REMOVE_LAST_ADMIN`).
 * At least one active employee must hold all three permissions at all times.
 */
export const ADMIN_LOCKOUT_GUARD_PERMISSIONS = [
  PERMISSION_CODE.ROLE_PERMISSION_UPDATE,
  PERMISSION_CODE.EMPLOYEE_ROLE_UPDATE,
  PERMISSION_CODE.SECURITY_UPDATE,
] as const
