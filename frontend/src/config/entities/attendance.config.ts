import { i18n } from "@/i18n"

/**
 * Map whose lookups resolve dynamically through i18next so switching locales
 * immediately returns localized labels without mutating exported references.
 */
class LocalizedLabelMap<K> extends Map<K, string> {
  private readonly resolvers: Map<K, () => string>

  constructor(entries: ReadonlyArray<readonly [K, () => string]>) {
    super(entries.map(([key]) => [key, ""]))
    this.resolvers = new Map(entries)
  }

  override get(key: K): string | undefined {
    const resolve = this.resolvers.get(key)
    return resolve ? resolve() : super.get(key)
  }

  override forEach(
    callbackfn: (value: string, key: K, map: Map<K, string>) => void,
    thisArg?: unknown,
  ): void {
    for (const key of this.keys()) {
      callbackfn.call(thisArg, this.get(key) ?? "", key, this)
    }
  }
}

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
  get [HOLIDAY_SCOPE.ALL](): string {
    return i18n.t("attendance:scannerCalendar.holidayScope.all")
  },
  get [HOLIDAY_SCOPE.POSITION](): string {
    return i18n.t("attendance:scannerCalendar.holidayScope.position")
  },
  get [HOLIDAY_SCOPE.EMPLOYEES](): string {
    return i18n.t("attendance:scannerCalendar.holidayScope.employees")
  },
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

/** Canonical attendance evaluation statuses returned by the attendance API. */
export const ATTENDANCE_STATUS = {
  ON_TIME: "ON_TIME",
  LATE: "LATE",
  EARLY_LEAVE: "EARLY_LEAVE",
  LATE_AND_EARLY_LEAVE: "LATE_AND_EARLY_LEAVE",
  ABSENT: "ABSENT",
  OVERTIME: "OVERTIME",
} as const

export const ATTENDANCE_STATUSES = [
  ATTENDANCE_STATUS.ON_TIME,
  ATTENDANCE_STATUS.LATE,
  ATTENDANCE_STATUS.EARLY_LEAVE,
  ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE,
  ATTENDANCE_STATUS.ABSENT,
  ATTENDANCE_STATUS.OVERTIME,
] as const
export type IAttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]

export const ATTENDANCE_PUNCH_ISSUES = ["NONE", "MISSING_CHECK_IN", "MISSING_CHECK_OUT"] as const
export type IAttendancePunchIssue = (typeof ATTENDANCE_PUNCH_ISSUES)[number]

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
  EARLY: "EARLY",
  ON_TIME: "ON_TIME",
  LATE: "LATE",
  UNAVAILABLE: "UNAVAILABLE",
} as const

export const CHECK_IN_VARIANCE_STATUS_VALUES = [
  CHECK_IN_VARIANCE_STATUS.EARLY,
  CHECK_IN_VARIANCE_STATUS.ON_TIME,
  CHECK_IN_VARIANCE_STATUS.LATE,
  CHECK_IN_VARIANCE_STATUS.UNAVAILABLE,
] as const

export type ICheckInVarianceStatus = (typeof CHECK_IN_VARIANCE_STATUS_VALUES)[number]

export const APPLICATION_TYPES = {
  LEAVE: {
    LABEL: "LEAVE" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.leave")
    },
  },
  OVERTIME: {
    LABEL: "OVERTIME" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.overtime")
    },
  },
  WORK_FROM_HOME: {
    LABEL: "WORK_FROM_HOME" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.workFromHome")
    },
  },
  SHIFT_SWAP: {
    LABEL: "SHIFT_SWAP" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.shiftSwap")
    },
  },
  LATE_EARLY: {
    LABEL: "LATE_EARLY" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.lateEarly")
    },
  },
  RESIGNATION: {
    LABEL: "RESIGNATION" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.resignation")
    },
  },
  FORGOT_CARD: {
    LABEL: "FORGOT_CARD" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.forgotCard")
    },
  },
  REGIME: {
    LABEL: "REGIME" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.regime")
    },
  },
  RECRUITMENT: {
    LABEL: "RECRUITMENT" as const,
    get DESCRIPTION(): string {
      return i18n.t("attendance:scannerCalendar.applicationTypeDescriptions.recruitment")
    },
  },
}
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
  MINE: "MINE",
  MANAGE: "MANAGE",
} as const

export const REGIME_TYPE = {
  PAID: "PAID",
  UNPAID: "UNPAID",
} as const

export const REGIME_TYPES = [REGIME_TYPE.PAID, REGIME_TYPE.UNPAID] as const
export type IRegimeType = (typeof REGIME_TYPES)[number]

export const LEAVE_SESSION = {
  FULL_DAY: "FULL_DAY",
  MORNING: "MORNING",
  AFTERNOON: "AFTERNOON",
  CUSTOM: "CUSTOM",
} as const

export const LEAVE_SESSION_VALUES = [
  LEAVE_SESSION.FULL_DAY,
  LEAVE_SESSION.MORNING,
  LEAVE_SESSION.AFTERNOON,
  LEAVE_SESSION.CUSTOM,
] as const
export type ILeaveSession = (typeof LEAVE_SESSION_VALUES)[number]

// Label Maps

export const ATTENDANCE_STATUS_LABELS: Record<string, string> = {
  get ON_TIME(): string {
    return i18n.t("attendance:scannerCalendar.attendanceStatus.onTime")
  },
  get LATE(): string {
    return i18n.t("attendance:scannerCalendar.attendanceStatus.late")
  },
  get EARLY_LEAVE(): string {
    return i18n.t("attendance:scannerCalendar.attendanceStatus.earlyLeave")
  },
  get LATE_AND_EARLY_LEAVE(): string {
    return i18n.t("attendance:scannerCalendar.attendanceStatus.lateAndEarlyLeave", {
      defaultValue: "Đi trễ & về sớm",
    })
  },
  get ABSENT(): string {
    return i18n.t("attendance:scannerCalendar.attendanceStatus.absent")
  },
  get OVERTIME(): string {
    return i18n.t("attendance:scannerCalendar.attendanceStatus.overtime")
  },
}

export const ATTENDANCE_STATUS_VARIANTS: Record<
  string,
  "success" | "warning" | "danger" | "info" | "neutral"
> = {
  ON_TIME: "success",
  LATE: "warning",
  EARLY_LEAVE: "warning",
  LATE_AND_EARLY_LEAVE: "danger",
  ABSENT: "danger",
  OVERTIME: "info",
}

export const APPLICATION_TYPE_LABELS: Record<string, string> = {
  get LEAVE(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.leave")
  },
  get OVERTIME(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.overtime")
  },
  get WORK_FROM_HOME(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.workFromHome")
  },
  get SHIFT_SWAP(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.shiftSwap")
  },
  get BUSINESS_TRIP(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.businessTrip")
  },
  get LATE_EARLY(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.lateEarly")
  },
  get REGIME(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.regime")
  },
  get RESIGNATION(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.resignation")
  },
  get FORGOT_CARD(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.forgotCard")
  },
  get RECRUITMENT(): string {
    return i18n.t("attendance:scannerCalendar.applicationTypeLabels.recruitment")
  },
}

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  get [APPLICATION_STATUS.PENDING](): string {
    return i18n.t("attendance:scannerCalendar.applicationStatus.pending")
  },
  get [APPLICATION_STATUS.PARTNER_PENDING](): string {
    return i18n.t("attendance:scannerCalendar.applicationStatus.partnerPending")
  },
  get [APPLICATION_STATUS.APPROVED](): string {
    return i18n.t("attendance:scannerCalendar.applicationStatus.approved")
  },
  get [APPLICATION_STATUS.REJECTED](): string {
    return i18n.t("attendance:scannerCalendar.applicationStatus.rejected")
  },
  get [APPLICATION_STATUS.CANCELLED](): string {
    return i18n.t("attendance:scannerCalendar.applicationStatus.cancelled")
  },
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

/** Localized display labels for holiday type enums. */
export const HOLIDAY_TYPE_LABELS: Map<IHolidayType, string> = new LocalizedLabelMap<IHolidayType>([
  [HOLIDAY_TYPE.NATIONAL, () => i18n.t("attendance:scannerCalendar.holidayType.national")],
  [HOLIDAY_TYPE.COMPANY, () => i18n.t("attendance:scannerCalendar.holidayType.company")],
])

export const UNKNOWN_HOLIDAY_TYPE_LABEL = i18n.t("attendance:scannerCalendar.holidayType.unknown")

/** Localized display labels keyed by zero-based month index. */
export const MONTH_LABELS: Map<number, string> = new LocalizedLabelMap<number>([
  [0, () => i18n.t("common:calendar.months.m0")],
  [1, () => i18n.t("common:calendar.months.m1")],
  [2, () => i18n.t("common:calendar.months.m2")],
  [3, () => i18n.t("common:calendar.months.m3")],
  [4, () => i18n.t("common:calendar.months.m4")],
  [5, () => i18n.t("common:calendar.months.m5")],
  [6, () => i18n.t("common:calendar.months.m6")],
  [7, () => i18n.t("common:calendar.months.m7")],
  [8, () => i18n.t("common:calendar.months.m8")],
  [9, () => i18n.t("common:calendar.months.m9")],
  [10, () => i18n.t("common:calendar.months.m10")],
  [11, () => i18n.t("common:calendar.months.m11")],
])

export const UNKNOWN_MONTH_LABEL = i18n.t("common:calendar.unknownMonth")

export const DAY_OF_WEEK_LABELS: Map<number, string> = new LocalizedLabelMap<number>([
  [0, () => i18n.t("common:calendar.weekdaysShort.sun")],
  [1, () => i18n.t("common:calendar.weekdaysShort.mon")],
  [2, () => i18n.t("common:calendar.weekdaysShort.tue")],
  [3, () => i18n.t("common:calendar.weekdaysShort.wed")],
  [4, () => i18n.t("common:calendar.weekdaysShort.thu")],
  [5, () => i18n.t("common:calendar.weekdaysShort.fri")],
  [6, () => i18n.t("common:calendar.weekdaysShort.sat")],
])

export const DAY_OF_WEEK_FULL_LABELS: Map<number, string> = new LocalizedLabelMap<number>([
  [0, () => i18n.t("common:calendar.weekdaysFull.sun")],
  [1, () => i18n.t("common:calendar.weekdaysFull.mon")],
  [2, () => i18n.t("common:calendar.weekdaysFull.tue")],
  [3, () => i18n.t("common:calendar.weekdaysFull.wed")],
  [4, () => i18n.t("common:calendar.weekdaysFull.thu")],
  [5, () => i18n.t("common:calendar.weekdaysFull.fri")],
  [6, () => i18n.t("common:calendar.weekdaysFull.sat")],
])

export const UNKNOWN_DAY_OF_WEEK_LABEL = i18n.t("common:calendar.unknownWeekday")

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

/** Resolves the localized full weekday name for a numeric day-of-week index (0 = Sunday .. 6 = Saturday). */
export function getDayOfWeekFullLabel(dayOfWeek: number): string {
  return DAY_OF_WEEK_FULL_LABELS.get(dayOfWeek) ?? i18n.t("common:calendar.unknownWeekday")
}
