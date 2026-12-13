export const EMPLOYEE_SHIFT_STATUSES = [
  "SCHEDULED",
  "HOLIDAY_PENDING",
  "CONFIRMED",
  "CANCELLED",
] as const
export type IEmployeeShiftStatus = (typeof EMPLOYEE_SHIFT_STATUSES)[number]

export const HOLIDAY_TYPE = {
  NATIONAL: "NATIONAL",
  COMPANY: "COMPANY",
} as const
export const HOLIDAY_TYPES = [HOLIDAY_TYPE.NATIONAL, HOLIDAY_TYPE.COMPANY] as const
export type IHolidayType = (typeof HOLIDAY_TYPES)[number]

/** Who the holiday applies to. */
export const HOLIDAY_SCOPE = {
  ALL: "ALL",
  POSITION: "POSITION",
  EMPLOYEES: "EMPLOYEES",
} as const

export const HOLIDAY_SCOPE_VALUES = [
  HOLIDAY_SCOPE.ALL,
  HOLIDAY_SCOPE.POSITION,
  HOLIDAY_SCOPE.EMPLOYEES,
] as const

export type IHolidayScope = (typeof HOLIDAY_SCOPE_VALUES)[number]

export const HOLIDAY_SCOPE_LABELS: Record<IHolidayScope, string> = {
  [HOLIDAY_SCOPE.ALL]: "Toàn công ty",
  [HOLIDAY_SCOPE.POSITION]: "Theo chức danh",
  [HOLIDAY_SCOPE.EMPLOYEES]: "Nhóm nhân viên",
}

export const ATTENDANCE_QUERY_KEYS = {
  HOLIDAYS: ["holidays"] as const,
  HOLIDAYS_RANGE: (startDate: string, endDate: string) => ["holidays", startDate, endDate] as const,
  MY_SCHEDULE: (date: string) => ["my-schedule", date] as const,
  MY_PLANNED_WEEK: (weekStart: string) => ["my-planned-week", weekStart] as const,
  EMPLOYEE_SCHEDULE: (employeeId: string, date: string) =>
    ["employee-schedule", employeeId, date] as const,
  SHIFTS: ["shifts"] as const,
} as const

export const ATTENDANCE_EMPLOYEE_PICKER_LIMIT = 200

export const ATTENDANCE_STATUSES = ["ON_TIME", "LATE", "EARLY_LEAVE", "ABSENT", "OVERTIME"] as const
export type IAttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]

/** Mirrored from the backend attendance matrix contract. */
export const ATTENDANCE_MATRIX_VIEW = {
  WEEK: "week",
  MONTH: "month",
} as const

export const ATTENDANCE_MATRIX_VIEW_VALUES = [
  ATTENDANCE_MATRIX_VIEW.WEEK,
  ATTENDANCE_MATRIX_VIEW.MONTH,
] as const

export type IAttendanceMatrixView = (typeof ATTENDANCE_MATRIX_VIEW_VALUES)[number]

/** Mirrored check-in variance values returned by the matrix API. */
export const CHECK_IN_VARIANCE_STATUS = {
  EARLY: "early",
  ON_TIME: "on_time",
  LATE: "late",
  UNAVAILABLE: "unavailable",
} as const

export const CHECK_IN_VARIANCE_STATUS_VALUES = [
  CHECK_IN_VARIANCE_STATUS.EARLY,
  CHECK_IN_VARIANCE_STATUS.ON_TIME,
  CHECK_IN_VARIANCE_STATUS.LATE,
  CHECK_IN_VARIANCE_STATUS.UNAVAILABLE,
] as const

export type ICheckInVarianceStatus = (typeof CHECK_IN_VARIANCE_STATUS_VALUES)[number]

export const APPLICATION_TYPES = {
  LEAVE: { LABEL: "LEAVE", DESCRIPTION: "Xin nghỉ phép" },
  OVERTIME: { LABEL: "OVERTIME", DESCRIPTION: "Tăng ca (OT)" },
  WORK_FROM_HOME: { LABEL: "WORK_FROM_HOME", DESCRIPTION: "Làm việc từ xa (WFH)" },
  SHIFT_SWAP: { LABEL: "SHIFT_SWAP", DESCRIPTION: "Đổi ca làm việc" },
  LATE_EARLY: { LABEL: "LATE_EARLY", DESCRIPTION: "Đi muộn/về sớm" },
  RESIGNATION: { LABEL: "RESIGNATION", DESCRIPTION: "Thôi việc" },
  FORGOT_CARD: { LABEL: "FORGOT_CARD", DESCRIPTION: "Quên chấm công" },
  REGIME: { LABEL: "REGIME", DESCRIPTION: "Đơn chế độ" },
  RECRUITMENT: { LABEL: "RECRUITMENT", DESCRIPTION: "Đề xuất tuyển dụng" },
} as const
export type IApplicationType = (typeof APPLICATION_TYPES)[keyof typeof APPLICATION_TYPES]["LABEL"]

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

export const APPLICATION_STATUS = {
  PENDING: "PENDING",
  PARTNER_PENDING: "PARTNER_PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const

export const APPLICATION_STATUSES = [
  APPLICATION_STATUS.PENDING,
  APPLICATION_STATUS.PARTNER_PENDING,
  APPLICATION_STATUS.APPROVED,
  APPLICATION_STATUS.REJECTED,
  APPLICATION_STATUS.CANCELLED,
] as const
export type IApplicationStatus = (typeof APPLICATION_STATUSES)[number]
export type IApplicationFilterStatus = IApplicationStatus | "all"

export const APPLICATION_FILTER = {
  ALL: "ALL",
} as const

export const APPLICATION_VIEW_MODE = {
  MINE: "mine",
  MANAGE: "manage",
} as const

export const REGIME_TYPE = {
  PAID: "PAID",
  UNPAID: "UNPAID",
} as const

export const REGIME_TYPES = [REGIME_TYPE.PAID, REGIME_TYPE.UNPAID] as const
export type IRegimeType = (typeof REGIME_TYPES)[number]

export const LEAVE_TYPE = {
  ANNUAL_LEAVE: "ANNUAL_LEAVE",
  SICK_LEAVE: "SICK_LEAVE",
  MATERNITY_LEAVE: "MATERNITY_LEAVE",
  BEREAVEMENT_LEAVE: "BEREAVEMENT_LEAVE",
  MARRIAGE_LEAVE: "MARRIAGE_LEAVE",
  UNPAID_LEAVE: "UNPAID_LEAVE",
  OTHER: "OTHER",
} as const

export const LEAVE_TYPE_VALUES = [
  LEAVE_TYPE.ANNUAL_LEAVE,
  LEAVE_TYPE.SICK_LEAVE,
  LEAVE_TYPE.MATERNITY_LEAVE,
  LEAVE_TYPE.BEREAVEMENT_LEAVE,
  LEAVE_TYPE.MARRIAGE_LEAVE,
  LEAVE_TYPE.UNPAID_LEAVE,
  LEAVE_TYPE.OTHER,
] as const
export type ILeaveType = (typeof LEAVE_TYPE_VALUES)[number]

// ─── Label Maps ───────────────────────────────────────────────

export const ATTENDANCE_STATUS_LABELS: Record<string, string> = {
  ON_TIME: "Đúng giờ",
  LATE: "Đi muộn",
  EARLY_LEAVE: "Về sớm",
  ABSENT: "Vắng mặt",
  OVERTIME: "Tăng ca",
}

export const ATTENDANCE_STATUS_VARIANTS: Record<
  string,
  "success" | "warning" | "danger" | "info" | "neutral"
> = {
  ON_TIME: "success",
  LATE: "warning",
  EARLY_LEAVE: "warning",
  ABSENT: "danger",
  OVERTIME: "info",
}

export const APPLICATION_TYPE_LABELS: Record<string, string> = {
  LEAVE: "Nghỉ phép",
  OVERTIME: "Tăng ca",
  WORK_FROM_HOME: "Làm từ xa",
  SHIFT_SWAP: "Đổi ca",
  BUSINESS_TRIP: "Công tác",
  LATE_EARLY: "Đi muộn/Về sớm",
  REGIME: "Chế độ",
  RESIGNATION: "Thôi việc",
  FORGOT_CARD: "Quên chấm công",
  RECRUITMENT: "Đề xuất tuyển dụng",
}

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  [APPLICATION_STATUS.PENDING]: "Đang duyệt",
  [APPLICATION_STATUS.PARTNER_PENDING]: "Chờ xác nhận đổi ca",
  [APPLICATION_STATUS.APPROVED]: "Đã duyệt",
  [APPLICATION_STATUS.REJECTED]: "Không duyệt",
  [APPLICATION_STATUS.CANCELLED]: "Đã hủy",
}

export const APPLICATION_STATUS_VARIANTS: Record<
  string,
  "success" | "warning" | "danger" | "info" | "neutral"
> = {
  [APPLICATION_STATUS.PENDING]: "warning",
  [APPLICATION_STATUS.PARTNER_PENDING]: "info",
  [APPLICATION_STATUS.APPROVED]: "success",
  [APPLICATION_STATUS.REJECTED]: "danger",
  [APPLICATION_STATUS.CANCELLED]: "neutral",
}

/** Vietnamese display labels for holiday type enums. */
export const HOLIDAY_TYPE_LABELS = new Map<IHolidayType, string>([
  [HOLIDAY_TYPE.NATIONAL, "Ngày lễ quốc gia"],
  [HOLIDAY_TYPE.COMPANY, "Ngày nghỉ công ty"],
])

export const UNKNOWN_HOLIDAY_TYPE_LABEL = "Ngày nghỉ"

/** Vietnamese display labels keyed by zero-based month index. */
export const MONTH_LABELS = new Map<number, string>([
  [0, "Tháng 1"],
  [1, "Tháng 2"],
  [2, "Tháng 3"],
  [3, "Tháng 4"],
  [4, "Tháng 5"],
  [5, "Tháng 6"],
  [6, "Tháng 7"],
  [7, "Tháng 8"],
  [8, "Tháng 9"],
  [9, "Tháng 10"],
  [10, "Tháng 11"],
  [11, "Tháng 12"],
])

export const UNKNOWN_MONTH_LABEL = "Tháng không hợp lệ"

export const DAY_OF_WEEK_LABELS = new Map<number, string>([
  [0, "CN"],
  [1, "T2"],
  [2, "T3"],
  [3, "T4"],
  [4, "T5"],
  [5, "T6"],
  [6, "T7"],
])

export const DAY_OF_WEEK_FULL_LABELS = new Map<number, string>([
  [0, "Chủ Nhật"],
  [1, "Thứ Hai"],
  [2, "Thứ Ba"],
  [3, "Thứ Tư"],
  [4, "Thứ Năm"],
  [5, "Thứ Sáu"],
  [6, "Thứ Bảy"],
])

export const UNKNOWN_DAY_OF_WEEK_LABEL = "Không xác định"

/** 0 = Sunday … 6 = Saturday (matches JS Date#getDay). */
export const DAY_OF_WEEK_VALUES = [0, 1, 2, 3, 4, 5, 6] as const
export type IDayOfWeek = (typeof DAY_OF_WEEK_VALUES)[number]

/** Mon → Sun display order for weekly schedule editors. */
export const WORK_WEEK_DISPLAY_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const

/** Select sentinel when a template day has no assigned shift. */
export const WEEKLY_SCHEDULE_OFF_SHIFT_VALUE = "__off__"

/** Profile link: use the signed-in account as the attendance employee. */
export const PERSONAL_EMPLOYEE_LINK_SELF = "self"

export const WEEKLY_SCHEDULE_QUERY_KEYS = {
  SETTINGS: ["weekly-schedule-settings"] as const,
} as const

export const WEEKLY_SCHEDULE_SETTINGS_FIELDS = [
  "triggerDayOfWeek",
  "triggerHour",
  "triggerMinute",
] as const

export function getDayOfWeekFullLabel(dayOfWeek: number) {
  return DAY_OF_WEEK_FULL_LABELS.get(dayOfWeek) ?? UNKNOWN_DAY_OF_WEEK_LABEL
}
