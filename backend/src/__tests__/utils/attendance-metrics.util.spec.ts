import { ATTENDANCE_PUNCH_ISSUE, ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import type { IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import { computeAttendanceMetrics } from "@/utils/attendance/attendance-metrics.util.ts"

function atLocal(day: number, hour: number, minute = 0) {
  return new Date(Date.UTC(2026, 11, day, hour - 7, minute))
}

const shiftDate = new Date(Date.UTC(2026, 11, 16))
const fullDayShift: IAttendanceShiftDTO = {
  startTime: 8 * 60,
  endTime: 17 * 60,
  breakStartTime: 12 * 60,
  breakEndTime: 13 * 60,
}

describe("computeAttendanceMetrics (no grace, clamped, break-aware)", () => {
  it("deducts full break for on-time 08:00-17:00 attendance", () => {
    const metrics = computeAttendanceMetrics({
      checkInAt: atLocal(16, 8, 0),
      checkOutAt: atLocal(16, 17, 0),
      shift: fullDayShift,
      shiftDate,
    })

    expect(metrics.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(metrics.totalWorkMinutes).toBe(480)
    expect(metrics.lateMinutes).toBe(0)
    expect(metrics.earlyLeaveMinutes).toBe(0)
    expect(metrics.overtimeMinutes).toBe(0)
  })

  it("subtracts unpaid break overlap from late arrival (12:30 -> work 240, late 240)", () => {
    const metrics = computeAttendanceMetrics({
      checkInAt: atLocal(16, 12, 30),
      checkOutAt: atLocal(16, 17, 0),
      shift: fullDayShift,
      shiftDate,
    })

    expect(metrics.status).toBe(ATTENDANCE_STATUS.LATE)
    expect(metrics.totalWorkMinutes).toBe(240)
    expect(metrics.lateMinutes).toBe(240)
    expect(metrics.earlyLeaveMinutes).toBe(0)
  })

  it("records LATE_AND_EARLY_LEAVE when both late and early leave occur", () => {
    const metrics = computeAttendanceMetrics({
      checkInAt: atLocal(16, 8, 30),
      checkOutAt: atLocal(16, 16, 30),
      shift: fullDayShift,
      shiftDate,
    })

    expect(metrics.status).toBe(ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE)
    expect(metrics.lateMinutes).toBe(30)
    expect(metrics.earlyLeaveMinutes).toBe(30)
    expect(metrics.totalWorkMinutes).toBe(420)
  })

  it("clamps work minutes to shiftNet and never auto-generates OT without approval", () => {
    const noOt = computeAttendanceMetrics({
      checkInAt: atLocal(16, 6, 30),
      checkOutAt: atLocal(16, 19, 30),
      shift: fullDayShift,
      shiftDate,
    })
    expect(noOt.totalWorkMinutes).toBe(480)
    expect(noOt.overtimeMinutes).toBe(0)
    expect(noOt.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(noOt.totalPaidMinutes).toBe(480)

    const withOt = computeAttendanceMetrics({
      checkInAt: atLocal(16, 6, 30),
      checkOutAt: atLocal(16, 19, 30),
      shift: fullDayShift,
      shiftDate,
      approvedOvertimeMinutes: 120,
    })
    expect(withOt.totalWorkMinutes).toBe(480)
    expect(withOt.overtimeMinutes).toBe(120)
    expect(withOt.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(withOt.totalPaidMinutes).toBe(600)

    const cappedOt = computeAttendanceMetrics({
      checkInAt: atLocal(16, 8, 0),
      checkOutAt: atLocal(16, 18, 30),
      shift: fullDayShift,
      shiftDate,
      approvedOvertimeMinutes: 120,
    })
    expect(cappedOt.overtimeMinutes).toBe(90)
  })

  it("reports zero work minutes and missing punch issue when only one punch exists", () => {
    const open = computeAttendanceMetrics({
      checkInAt: atLocal(16, 8, 5),
      checkOutAt: null,
      shift: fullDayShift,
      shiftDate,
      isRegionClosed: false,
    })
    expect(open.totalWorkMinutes).toBe(0)
    expect(open.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_OUT)
    expect(open.status).toBe(ATTENDANCE_STATUS.LATE)

    const closedMissingIn = computeAttendanceMetrics({
      checkInAt: null,
      checkOutAt: atLocal(16, 17, 5),
      shift: fullDayShift,
      shiftDate,
      isRegionClosed: true,
    })
    expect(closedMissingIn.totalWorkMinutes).toBe(0)
    expect(closedMissingIn.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_IN)
    expect(closedMissingIn.status).toBe(ATTENDANCE_STATUS.ABSENT)
  })

  it("keeps legacy gross minutes when a shift has no unpaid break", () => {
    const metrics = computeAttendanceMetrics({
      checkInAt: atLocal(16, 8, 0),
      checkOutAt: atLocal(16, 17, 0),
      shift: { ...fullDayShift, breakStartTime: null, breakEndTime: null },
      shiftDate,
    })
    expect(metrics.totalWorkMinutes).toBe(540)
  })

  it("counts 1 minute late with zero grace period", () => {
    const metrics = computeAttendanceMetrics({
      checkInAt: atLocal(16, 8, 1),
      checkOutAt: atLocal(16, 17, 0),
      shift: fullDayShift,
      shiftDate,
    })
    expect(metrics.lateMinutes).toBe(1)
    expect(metrics.status).toBe(ATTENDANCE_STATUS.LATE)
  })

  it("keeps work + late + early consistent with shiftNet on odd-second punches", () => {
    const metrics = computeAttendanceMetrics({
      checkInAt: new Date(Date.UTC(2026, 11, 16, 1, 0, 30)),
      checkOutAt: new Date(Date.UTC(2026, 11, 16, 9, 59, 30)),
      shift: fullDayShift,
      shiftDate,
    })
    expect(metrics.lateMinutes).toBe(1)
    expect(metrics.earlyLeaveMinutes).toBe(1)
    expect(metrics.totalWorkMinutes).toBe(478)
    expect(metrics.totalWorkMinutes + metrics.lateMinutes + metrics.earlyLeaveMinutes).toBe(480)
  })
})
