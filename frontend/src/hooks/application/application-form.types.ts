import { LEAVE_SESSION, REGIME_TYPE } from "@/config/entities/attendance.config"

/** Combines local date and time inputs into an ISO timestamp. */
export const combineDateAndTime = (dateStr: string, timeStr: string) => {
  if (!dateStr || !timeStr) return undefined
  try {
    return new Date(`${dateStr}T${timeStr}`).toISOString()
  } catch {
    return undefined
  }
}

export interface IApplicationFormState {
  startDate: string
  endDate: string
  reason: string
  note: string
  leaveRegimeType: typeof REGIME_TYPE.PAID | typeof REGIME_TYPE.UNPAID
  leaveSession:
    typeof LEAVE_SESSION.FULL_DAY | typeof LEAVE_SESSION.MORNING | typeof LEAVE_SESSION.AFTERNOON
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
