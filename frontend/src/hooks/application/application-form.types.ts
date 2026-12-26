import { type ILeaveSession, LEAVE_SESSION, REGIME_TYPE } from "@/config/entities/attendance.config"

/** Combines local date and time inputs into an ISO timestamp. */
export const combineDateAndTime = (dateStr: string, timeStr: string) => {
  if (!dateStr || !timeStr) return undefined
  try {
    return new Date(`${dateStr}T${timeStr}`).toISOString()
  } catch {
    return undefined
  }
}

/** Converts an `HH:mm` clock string into integer minutes from local midnight (`0..1440`). */
export const clockStringToMinutes = (clockStr: string): number | undefined => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(clockStr.trim())
  if (!match) return undefined
  const hours = Number(match[1])
  const mins = Number(match[2])
  if (hours < 0 || hours > 24 || mins < 0 || mins >= 60) return undefined
  return hours * 60 + mins
}

export interface IApplicationFormState {
  startDate: string
  endDate: string
  reason: string
  note: string
  leaveRegimeType: typeof REGIME_TYPE.PAID | typeof REGIME_TYPE.UNPAID
  leaveSession: ILeaveSession
  leaveStartTime: string
  leaveEndTime: string
  regimeCategoryId: string
  regimeLateMinutes: number
  regimeEarlyMinutes: number
  employeeShiftId: string
  overtimeHours: number
  durationMinutes: number
  isLate: boolean
  swapWithEmployeeId: string
  swapWithShiftId: string
  swapWithDate: string
  location: string
  documentUrl: string
  checkInAt: string
  checkOutAt: string
  // recruitment
  positionId: string
  positionName: string
  quantity: number
  requirements: string
}

/** Creates a clean form model for a new application item. */
export const getInitialFormState = (): IApplicationFormState => ({
  startDate: "",
  endDate: "",
  reason: "",
  note: "",
  leaveRegimeType: REGIME_TYPE.PAID,
  leaveSession: LEAVE_SESSION.FULL_DAY,
  leaveStartTime: "08:00",
  leaveEndTime: "12:00",
  regimeCategoryId: "",
  regimeLateMinutes: 0,
  regimeEarlyMinutes: 0,
  employeeShiftId: "",
  overtimeHours: 0,
  durationMinutes: 30,
  isLate: true,
  swapWithEmployeeId: "",
  swapWithShiftId: "",
  swapWithDate: "",
  location: "",
  documentUrl: "",
  checkInAt: "",
  checkOutAt: "",
  positionId: "",
  positionName: "",
  quantity: 1,
  requirements: "",
})
