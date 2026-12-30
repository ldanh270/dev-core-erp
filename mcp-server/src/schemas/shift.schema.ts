/** Payload for defining a new working shift template (`HH:mm` times and work-day weight). */
export interface ICreateShiftInput {
  name: string
  startTime: string
  endTime: string
  breakStartTime?: string | null
  breakEndTime?: string | null
  workDayValue?: number
  color?: string
  isActive?: boolean
}

/** Partial payload for updating an existing working shift definition. */
export interface IUpdateShiftInput {
  name?: string
  startTime?: string
  endTime?: string
  breakStartTime?: string | null
  breakEndTime?: string | null
  workDayValue?: number
  color?: string
  isActive?: boolean
}

/** Payload for batch-assigning a shift to employees across an inclusive `YYYY-MM-DD` date range. */
export interface IAssignScheduleInput {
  employeeIds: string[]
  shiftId: string
  startDate: string
  endDate: string
}

/** Payload for overriding a single employee's scheduled shift on a specific date. */
export interface IOverrideShiftInput {
  employeeId: string
  date: string
  shiftId: string
  note?: string
}

/** Inclusive date window used to preview or materialize generated shift schedules. */
export interface IGenerateScheduleInput {
  startDate: string
  endDate: string
}

/** Weekly cron schedule controlling automated schedule generation (`0=Sun..6=Sat`). */
export interface IUpdateScheduleSettingsInput {
  triggerDayOfWeek: number
  triggerHour?: number
  triggerMinute?: number
}

/** Payload for creating a reusable 7-day shift template assignable to employees. */
export interface ICreateWeeklyTemplateInput {
  name: string
  description?: string
  isDefault?: boolean
  shifts: {
    dayOfWeek: number
    shiftId: string
  }[]
}

/** Partial payload for modifying a weekly schedule template and its day-to-shift mappings. */
export interface IUpdateWeeklyTemplateInput {
  name?: string
  description?: string
  isDefault?: boolean
  shifts?: {
    dayOfWeek: number
    shiftId: string
  }[]
}

/** Payload for submitting a shift swap or shift change request on a scheduled workday. */
export interface ICreateShiftChangeRequestInput {
  date: string
  employeeShiftId: string
  workingShiftId?: string
  swapWithEmployeeId?: string
  swapWithShiftId?: string
  reason?: string
  note?: string
  assignedToId?: string
}

/** Payload for registering a public, company, or custom holiday span. */
export interface ICreateHolidayInput {
  name: string
  startDate: string
  endDate: string
  type: "public" | "company" | "other"
  description?: string
  isActive?: boolean
}

/** Partial payload for updating an existing holiday calendar entry. */
export interface IUpdateHolidayInput {
  name?: string
  startDate?: string
  endDate?: string
  type?: "public" | "company" | "other"
  description?: string
  isActive?: boolean
}
