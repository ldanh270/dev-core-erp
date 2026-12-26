import { ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import type { IAttendanceRecordDTO } from "@/types/attendance.types.ts"
import { resolveExcusedAttendanceMinutes } from "@/utils/payroll/resolve-excused-attendance-minutes.util.ts"

function record(
  overrides: Partial<IAttendanceRecordDTO> & { employeeShiftId: string; date: string },
): IAttendanceRecordDTO {
  return {
    id: `rec-${overrides.employeeShiftId}`,
    employeeId: "emp-1",
    status: ATTENDANCE_STATUS.LATE,
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    overtimeMinutes: 0,
    totalWorkMinutes: 420,
    ...overrides,
  }
}

describe("resolveExcusedAttendanceMinutes", () => {
  it("applies LATE_EARLY strictly per shift without leaking excusal to other days", () => {
    const result = resolveExcusedAttendanceMinutes({
      records: [
        record({ employeeShiftId: "shift-1", date: "2026-12-10T00:00:00.000Z", lateMinutes: 10 }),
        record({ employeeShiftId: "shift-2", date: "2026-12-11T00:00:00.000Z", lateMinutes: 30 }),
      ],
      approvedLateEarlyApps: [
        {
          type: "LATE_EARLY",
          lateEarlyDetail: { employeeShiftId: "shift-1", isLate: true, durationMinutes: 60 },
        },
      ],
      approvedRegimeApps: [],
    })

    expect(result.excusedLateMinutes).toBe(10)
    expect(result.effectiveLateMinutes).toBe(30)
  })

  it("uses max(regime, lateEarly) per shift when both apply on the same day", () => {
    const result = resolveExcusedAttendanceMinutes({
      records: [
        record({
          employeeShiftId: "shift-1",
          date: "2026-12-10T00:00:00.000Z",
          lateMinutes: 50,
          earlyLeaveMinutes: 25,
        }),
      ],
      approvedLateEarlyApps: [
        {
          type: "LATE_EARLY",
          lateEarlyDetail: { employeeShiftId: "shift-1", isLate: true, durationMinutes: 20 },
        },
      ],
      approvedRegimeApps: [
        {
          type: "REGIME",
          startDate: "2026-12-01T00:00:00.000Z",
          endDate: "2026-12-31T00:00:00.000Z",
          regimeDetail: { lateMinutes: 40, earlyMinutes: 30 },
        },
      ],
    })

    expect(result.excusedLateMinutes).toBe(40)
    expect(result.effectiveLateMinutes).toBe(10)
    expect(result.excusedEarlyMinutes).toBe(25)
    expect(result.effectiveEarlyMinutes).toBe(0)
  })
})
