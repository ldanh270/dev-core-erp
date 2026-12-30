import type { IAttendanceRecordDTO } from "@/types/attendance.types.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"

import { ApplicationType } from "@prisma/client"

export interface IApprovedLateEarlyApp {
  type: string
  lateEarlyDetail: {
    employeeShiftId?: string | null
    isLate: boolean
    durationMinutes: number
  } | null
}

export interface IApprovedRegimeApp {
  type: string
  startDate: Date | string
  endDate: Date | string
  regimeDetail: {
    lateMinutes: number
    earlyMinutes: number
  } | null
}

export interface IExcusedAttendanceResult {
  excusedLateMinutes: number
  excusedEarlyMinutes: number
  effectiveLateMinutes: number
  effectiveEarlyMinutes: number
}

/**
 * Computes effective late/early-leave minutes per shift without leaking excusals across shifts.
 * When both a standing REGIME allowance and a shift-specific LATE_EARLY request apply on the same
 * shift, the larger allowance wins (`max`) to avoid double-excusing the same tardiness.
 */
export function resolveExcusedAttendanceMinutes(params: {
  records: IAttendanceRecordDTO[]
  approvedLateEarlyApps: IApprovedLateEarlyApp[]
  approvedRegimeApps: IApprovedRegimeApp[]
}): IExcusedAttendanceResult {
  const { records, approvedLateEarlyApps, approvedRegimeApps } = params

  const lateEarlyByShift = new Map<string, { late: number; early: number }>()
  for (const app of approvedLateEarlyApps) {
    if (app.type !== ApplicationType.LATE_EARLY || !app.lateEarlyDetail?.employeeShiftId) continue
    const shiftId = app.lateEarlyDetail.employeeShiftId
    const entry = lateEarlyByShift.get(shiftId) ?? { late: 0, early: 0 }
    if (app.lateEarlyDetail.isLate) {
      entry.late += Math.max(0, app.lateEarlyDetail.durationMinutes)
    } else {
      entry.early += Math.max(0, app.lateEarlyDetail.durationMinutes)
    }
    lateEarlyByShift.set(shiftId, entry)
  }

  let totalExcusedLate = 0
  let totalExcusedEarly = 0
  let totalEffectiveLate = 0
  let totalEffectiveEarly = 0

  for (const record of records) {
    const shiftTz = record.employeeShift?.shift?.timezone
    const recordDateMs = getAttendanceDateOnly(record.date, shiftTz).getTime()
    const shiftLateEarly = lateEarlyByShift.get(record.employeeShiftId) ?? { late: 0, early: 0 }

    let regimeLate = 0
    let regimeEarly = 0
    for (const app of approvedRegimeApps) {
      if (app.type !== ApplicationType.REGIME || !app.regimeDetail) continue
      const startMs = getAttendanceDateOnly(app.startDate, shiftTz).getTime()
      const endMs = getAttendanceDateOnly(app.endDate, shiftTz).getTime()
      if (recordDateMs >= startMs && recordDateMs <= endMs) {
        regimeLate = Math.max(regimeLate, app.regimeDetail.lateMinutes)
        regimeEarly = Math.max(regimeEarly, app.regimeDetail.earlyMinutes)
      }
    }

    const allowedLate = Math.max(shiftLateEarly.late, regimeLate)
    const allowedEarly = Math.max(shiftLateEarly.early, regimeEarly)
    const actualLate = record.lateMinutes ?? 0
    const actualEarly = record.earlyLeaveMinutes ?? 0

    const excusedLate = Math.min(actualLate, allowedLate)
    const excusedEarly = Math.min(actualEarly, allowedEarly)

    totalExcusedLate += excusedLate
    totalExcusedEarly += excusedEarly
    totalEffectiveLate += Math.max(0, actualLate - excusedLate)
    totalEffectiveEarly += Math.max(0, actualEarly - excusedEarly)
  }

  return {
    excusedLateMinutes: totalExcusedLate,
    excusedEarlyMinutes: totalExcusedEarly,
    effectiveLateMinutes: totalEffectiveLate,
    effectiveEarlyMinutes: totalEffectiveEarly,
  }
}
