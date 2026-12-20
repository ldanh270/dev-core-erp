import type { IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import {
  getShiftDateTimes,
  getShiftDurationMinutes,
  isActualShiftMatched,
  isOvernightShift,
} from "@/utils/attendance/attendance-shift.util.ts"

const dayShift: IAttendanceShiftDTO = { startTime: 8 * 60, endTime: 17 * 60 }
const nightShift: IAttendanceShiftDTO = { startTime: 22 * 60, endTime: 6 * 60 }

describe("attendance-shift.util", () => {
  it("computes shift duration for regular and overnight shifts", () => {
    expect(getShiftDurationMinutes(dayShift.startTime, dayShift.endTime)).toBe(540)
    expect(getShiftDurationMinutes(nightShift.startTime, nightShift.endTime)).toBe(480)
  })

  it("advances end date by one day for overnight shifts", () => {
    const { start, end } = getShiftDateTimes(new Date(Date.UTC(2026, 7, 2)), nightShift)
    expect(end.getTime() - start.getTime()).toBe(8 * 60 * 60 * 1000)
    expect(isOvernightShift(nightShift)).toBe(true)
    expect(isOvernightShift(dayShift)).toBe(false)
  })

  it("matches exact scheduled boundaries", () => {
    expect(isActualShiftMatched(8 * 60, 17 * 60, dayShift)).toBe(true)
    expect(isActualShiftMatched(8 * 60 + 1, 17 * 60, dayShift)).toBe(false)
  })
})
