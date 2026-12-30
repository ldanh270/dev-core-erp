/** Lifecycle statuses for an employee's scheduled shift instance. */
export const EMPLOYEE_SHIFT_STATUS = {
  SCHEDULED: "SCHEDULED",
  HOLIDAY_PENDING: "HOLIDAY_PENDING",
  CONFIRMED: "CONFIRMED",
  CANCELLED: "CANCELLED",
} as const

/** Allowed employee shift statuses for Zod schema validation. */
export const EMPLOYEE_SHIFT_STATUSES = [
  EMPLOYEE_SHIFT_STATUS.SCHEDULED,
  EMPLOYEE_SHIFT_STATUS.HOLIDAY_PENDING,
  EMPLOYEE_SHIFT_STATUS.CONFIRMED,
  EMPLOYEE_SHIFT_STATUS.CANCELLED,
] as const
/** Union type of valid employee shift statuses. */
export type IEmployeeShiftStatus = (typeof EMPLOYEE_SHIFT_STATUSES)[number]

/** Allowed holiday categories mirroring the backend holiday schema. */
export const HOLIDAY_TYPES = ["NATIONAL", "COMPANY"] as const

/** Union type of valid holiday categories. */
export type IHolidayType = (typeof HOLIDAY_TYPES)[number]

/** Evaluated attendance outcome states derived from shift check-in/check-out records. */
export const ATTENDANCE_STATUS = {
  ON_TIME: "ON_TIME",
  LATE: "LATE",
  EARLY_LEAVE: "EARLY_LEAVE",
  LATE_AND_EARLY_LEAVE: "LATE_AND_EARLY_LEAVE",
  ABSENT: "ABSENT",
  OVERTIME: "OVERTIME",
} as const

/** Allowed attendance statuses for query filters and Zod validation. */
export const ATTENDANCE_STATUSES = [
  ATTENDANCE_STATUS.ON_TIME,
  ATTENDANCE_STATUS.LATE,
  ATTENDANCE_STATUS.EARLY_LEAVE,
  ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE,
  ATTENDANCE_STATUS.ABSENT,
  ATTENDANCE_STATUS.OVERTIME,
] as const
/** Union type of valid attendance statuses. */
export type IAttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]

/** Supported HR application types with their Vietnamese display descriptions. */
export const APPLICATION_TYPES = {
  LEAVE: { LABEL: "LEAVE", DESCRIPTION: "Xin nghỉ phép" },
  OVERTIME: { LABEL: "OVERTIME", DESCRIPTION: "Làm thêm giờ (OT)" },
  WORK_FROM_HOME: { LABEL: "WORK_FROM_HOME", DESCRIPTION: "Làm việc từ xa (WFH)" },
  SHIFT_SWAP: { LABEL: "SHIFT_SWAP", DESCRIPTION: "Đổi ca làm việc" },
  LATE_EARLY: { LABEL: "LATE_EARLY", DESCRIPTION: "Đi muộn/về sớm" },
  RESIGNATION: { LABEL: "RESIGNATION", DESCRIPTION: "Thôi việc" },
  FORGOT_CARD: { LABEL: "FORGOT_CARD", DESCRIPTION: "Quên chấm công" },
  REGIME: { LABEL: "REGIME", DESCRIPTION: "Đơn chế độ" },
  RECRUITMENT: { LABEL: "RECRUITMENT", DESCRIPTION: "Đề xuất tuyển dụng" },
} as const
/** Union type of all supported HR application type codes. */
export type IApplicationType = (typeof APPLICATION_TYPES)[keyof typeof APPLICATION_TYPES]["LABEL"]

/** Tuple of all HR application type values for Zod enum validation. */
export const APPLICATION_TYPE_VALUES = [
  APPLICATION_TYPES.LEAVE.LABEL,
  APPLICATION_TYPES.OVERTIME.LABEL,
  APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
  APPLICATION_TYPES.SHIFT_SWAP.LABEL,
  APPLICATION_TYPES.LATE_EARLY.LABEL,
  APPLICATION_TYPES.RESIGNATION.LABEL,
  APPLICATION_TYPES.FORGOT_CARD.LABEL,
  APPLICATION_TYPES.REGIME.LABEL,
  APPLICATION_TYPES.RECRUITMENT.LABEL,
] as const

/** Approval workflow statuses for submitted HR applications. */
export const APPLICATION_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const

/** Allowed HR application statuses for schema validation. */
export const APPLICATION_STATUSES = [
  APPLICATION_STATUS.PENDING,
  APPLICATION_STATUS.APPROVED,
  APPLICATION_STATUS.REJECTED,
  APPLICATION_STATUS.CANCELLED,
] as const
/** Union type of valid HR application workflow statuses. */
export type IApplicationStatus = (typeof APPLICATION_STATUSES)[number]

/** Compensation regime categories applied to leave requests. */
export const REGIME_TYPE = {
  PAID: "PAID",
  UNPAID: "UNPAID",
} as const

/** Allowed leave regime types for schema validation. */
export const REGIME_TYPES = [REGIME_TYPE.PAID, REGIME_TYPE.UNPAID] as const

/** Union type of valid leave regime types. */
export type IRegimeType = (typeof REGIME_TYPES)[number]

/** Categorized leave reasons supported by HR leave applications. */
export const LEAVE_TYPE = {
  ANNUAL_LEAVE: "ANNUAL_LEAVE",
  SICK_LEAVE: "SICK_LEAVE",
  MATERNITY_LEAVE: "MATERNITY_LEAVE",
  BEREAVEMENT_LEAVE: "BEREAVEMENT_LEAVE",
  MARRIAGE_LEAVE: "MARRIAGE_LEAVE",
  UNPAID_LEAVE: "UNPAID_LEAVE",
  OTHER: "OTHER",
} as const

/** Allowed leave type codes for schema validation. */
export const LEAVE_TYPE_VALUES = [
  LEAVE_TYPE.ANNUAL_LEAVE,
  LEAVE_TYPE.SICK_LEAVE,
  LEAVE_TYPE.MATERNITY_LEAVE,
  LEAVE_TYPE.BEREAVEMENT_LEAVE,
  LEAVE_TYPE.MARRIAGE_LEAVE,
  LEAVE_TYPE.UNPAID_LEAVE,
  LEAVE_TYPE.OTHER,
] as const
/** Union type of valid leave type codes. */
export type ILeaveType = (typeof LEAVE_TYPE_VALUES)[number]

/** Leave types that deduct from an employee's paid annual/statutory leave quota. */
export const PAID_LEAVE_TYPES: ILeaveType[] = [
  LEAVE_TYPE.ANNUAL_LEAVE,
  LEAVE_TYPE.SICK_LEAVE,
  LEAVE_TYPE.BEREAVEMENT_LEAVE,
  LEAVE_TYPE.MARRIAGE_LEAVE,
]

/** Default annual leave quotas in working days (`0` indicates unlimited/unchecked). */
export const LEAVE_BALANCE_DEFAULTS: Record<ILeaveType, number> = {
  ANNUAL_LEAVE: 12,
  SICK_LEAVE: 30,
  MATERNITY_LEAVE: 180,
  BEREAVEMENT_LEAVE: 3,
  MARRIAGE_LEAVE: 3,
  UNPAID_LEAVE: 0, // unlimited (no balance check)
  OTHER: 0, // unlimited
}

/** 0 = Sunday … 6 = Saturday (matches `Date#getDay`). */
export const DAY_OF_WEEK_VALUES = [0, 1, 2, 3, 4, 5, 6] as const

/** Numeric day-of-week union (`0` through `6`). */
export type IDayOfWeek = (typeof DAY_OF_WEEK_VALUES)[number]

/** Singleton record identifier for global weekly schedule auto-generation settings. */
export const WEEKLY_SCHEDULE_SETTINGS_ID = "GLOBAL" as const

/** Fallback trigger schedule (Monday 07:00) for automated weekly shift generation. */
export const WEEKLY_SCHEDULE_DEFAULTS = {
  TRIGGER_DAY_OF_WEEK: 1,
  TRIGGER_HOUR: 7,
  TRIGGER_MINUTE: 0,
} as const

/** Query-parameter keys accepted by the attendance listing API. */
export const ATTENDANCE_QUERY_PARAMS = {
  START_DATE: "startDate",
  END_DATE: "endDate",
  EMPLOYEE_ID: "employeeId",
  STATUS: "status",
  PERSONAL_ONLY: "personalOnly",
} as const
