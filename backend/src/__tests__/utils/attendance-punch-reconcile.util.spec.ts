import {
  ATTENDANCE_PUNCH_DIRECTION,
  ATTENDANCE_PUNCH_ISSUE,
  ATTENDANCE_PUNCH_SOURCE,
  ATTENDANCE_STATUS,
} from "@/configs/entities/attendance.config.ts"
import type { IAttendancePunchDTO, IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import { reconcileShiftPunches } from "@/utils/attendance/attendance-punch-reconcile.util.ts"
import { buildShiftRegions } from "@/utils/attendance/attendance-shift-regions.util.ts"

function atLocal(day: number, hour: number, minute = 0, second = 0) {
  return new Date(Date.UTC(2026, 11, day, hour - 7, minute, second))
}

function dateOnly(day: number) {
  return new Date(Date.UTC(2026, 11, day))
}

function punch(
  id: string,
  punchedAt: Date,
  overrides: Partial<IAttendancePunchDTO> = {},
): IAttendancePunchDTO {
  return {
    id,
    employeeId: "emp-1",
    punchedAt,
    lat: 15.96,
    lng: 108.26,
    source: ATTENDANCE_PUNCH_SOURCE.DEVICE,
    ...overrides,
  }
}

const am: IAttendanceShiftDTO = { id: "s-am", startTime: 8 * 60, endTime: 12 * 60 }
const pm: IAttendanceShiftDTO = { id: "s-pm", startTime: 13 * 60, endTime: 17 * 60 }
const fullDay: IAttendanceShiftDTO = {
  id: "s-full",
  startTime: 8 * 60,
  endTime: 17 * 60,
  breakStartTime: 12 * 60,
  breakEndTime: 13 * 60,
}
const night: IAttendanceShiftDTO = { id: "s-night", startTime: 22 * 60, endTime: 6 * 60 }

describe("reconcileShiftPunches (full matrix from plan 1.4)", () => {
  const twoShiftRegions = () =>
    buildShiftRegions([
      { employeeShiftId: "es-am", date: dateOnly(10), shift: am },
      { employeeShiftId: "es-pm", date: dateOnly(10), shift: pm },
    ])

  const endOfDay = atLocal(11, 2, 0)

  it("handles two complete shifts: 07:50, 12:05, 12:55, 17:10", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [
        punch("p1", atLocal(10, 7, 50)),
        punch("p2", atLocal(10, 12, 5)),
        punch("p3", atLocal(10, 12, 55)),
        punch("p4", atLocal(10, 17, 10)),
      ],
      now: endOfDay,
    })

    expect(results[0].metrics.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(results[0].metrics.totalWorkMinutes).toBe(240)
    expect(results[1].metrics.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(results[1].metrics.totalWorkMinutes).toBe(240)
  })

  it("keeps shift 2 intact when shift 1 misses checkout: 08:00, 13:00, 17:00", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [
        punch("p1", atLocal(10, 8, 0)),
        punch("p2", atLocal(10, 13, 0)),
        punch("p3", atLocal(10, 17, 0)),
      ],
      now: endOfDay,
    })

    expect(results[0].metrics.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_OUT)
    expect(results[0].metrics.totalWorkMinutes).toBe(0)
    expect(results[1].metrics.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(results[1].metrics.totalWorkMinutes).toBe(240)
  })

  it("marks both shifts missing when only 08:00 and 17:00 are punched", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [punch("p1", atLocal(10, 8, 0)), punch("p2", atLocal(10, 17, 0))],
      now: endOfDay,
    })

    expect(results[0].metrics.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_OUT)
    expect(results[1].metrics.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_IN)
  })

  it("handles skipped shift 1 with punch after midpoint: 12:40, 17:00", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [punch("p1", atLocal(10, 12, 40)), punch("p2", atLocal(10, 17, 0))],
      now: endOfDay,
    })

    expect(results[0].hasPunches).toBe(false)
    expect(results[1].metrics.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(results[1].metrics.totalWorkMinutes).toBe(240)
  })

  it("follows pure midpoint rule for 12:10, 17:00 (both missing check-in)", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [punch("p1", atLocal(10, 12, 10)), punch("p2", atLocal(10, 17, 0))],
      now: endOfDay,
    })

    expect(results[0].metrics.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_IN)
    expect(results[1].metrics.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_IN)
  })

  it("calculates independent lateness for both shifts: 08:30, 12:00, 13:45, 17:00", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [
        punch("p1", atLocal(10, 8, 30)),
        punch("p2", atLocal(10, 12, 0)),
        punch("p3", atLocal(10, 13, 45)),
        punch("p4", atLocal(10, 17, 0)),
      ],
      now: endOfDay,
    })

    expect(results[0].metrics.lateMinutes).toBe(30)
    expect(results[1].metrics.lateMinutes).toBe(45)
  })

  it("deduplicates spam taps and takes earliest IN / latest OUT", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [
        punch("p1", atLocal(10, 7, 55, 0)),
        punch("p2", atLocal(10, 7, 55, 30)),
        punch("p3", atLocal(10, 10, 30)),
        punch("p4", atLocal(10, 12, 2)),
        punch("p5", atLocal(10, 12, 5)),
      ],
      now: endOfDay,
    })

    expect(results[0].checkInPunch?.id).toBe("p1")
    expect(results[0].checkOutPunch?.id).toBe("p5")
    expect(results[0].metrics.totalWorkMinutes).toBe(240)
  })

  it("handles overnight shift followed by morning shift (boundary 07:00)", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-night", date: dateOnly(10), shift: night },
      { employeeShiftId: "es-day", date: dateOnly(11), shift: fullDay },
    ])
    const { results } = reconcileShiftPunches({
      regions,
      punches: [
        punch("p1", atLocal(10, 21, 50)),
        punch("p2", atLocal(11, 6, 5)),
        punch("p3", atLocal(11, 7, 50)),
        punch("p4", atLocal(11, 17, 5)),
      ],
      now: atLocal(12, 1, 0),
    })

    expect(results[0].checkInPunch?.id).toBe("p1")
    expect(results[0].checkOutPunch?.id).toBe("p2")
    expect(results[0].metrics.totalWorkMinutes).toBe(480)
    expect(results[1].checkInPunch?.id).toBe("p3")
    expect(results[1].checkOutPunch?.id).toBe("p4")
    expect(results[1].metrics.totalWorkMinutes).toBe(480)
  })

  it("assigns 06:30 after overnight shift as night checkout (< 07:00)", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-night", date: dateOnly(10), shift: night },
      { employeeShiftId: "es-day", date: dateOnly(11), shift: fullDay },
    ])
    const { results } = reconcileShiftPunches({
      regions,
      punches: [punch("p1", atLocal(10, 22, 0)), punch("p2", atLocal(11, 6, 30))],
      now: atLocal(12, 1, 0),
    })

    expect(results[0].checkOutPunch?.id).toBe("p2")
    expect(results[0].metrics.totalWorkMinutes).toBe(480)
    expect(results[1].hasPunches).toBe(false)
  })

  it("honors pinned FORGOT_CARD punches even inside another region or debounce window", () => {
    const { results } = reconcileShiftPunches({
      regions: twoShiftRegions(),
      punches: [
        punch("p1", atLocal(10, 12, 10)),
        punch("p2", atLocal(10, 17, 0)),
        punch("fc1", atLocal(10, 12, 10), {
          source: ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD,
          employeeShiftId: "es-pm",
          direction: ATTENDANCE_PUNCH_DIRECTION.IN,
        }),
      ],
      now: endOfDay,
    })

    expect(results[1].checkInPunch?.id).toBe("fc1")
    expect(results[1].checkOutPunch?.id).toBe("p2")
    expect(results[1].metrics.status).toBe(ATTENDANCE_STATUS.ON_TIME)
    expect(results[1].metrics.totalWorkMinutes).toBe(240)
  })

  it("treats single punch at 17:05 on 08-17 shift as MISSING_CHECK_IN", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-full", date: dateOnly(10), shift: fullDay },
    ])
    const { results, resolvedActionByPunchId } = reconcileShiftPunches({
      regions,
      punches: [punch("p1", atLocal(10, 17, 5))],
      now: endOfDay,
    })

    expect(resolvedActionByPunchId.get("p1")).toBe(ATTENDANCE_PUNCH_DIRECTION.OUT)
    expect(results[0].metrics.punchIssue).toBe(ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_IN)
    expect(results[0].metrics.status).toBe(ATTENDANCE_STATUS.ABSENT)
  })

  it("prioritizes approved FORGOT_CARD correction over earlier erroneous DEVICE IN and later DEVICE OUT", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-full", date: dateOnly(10), shift: fullDay },
    ])
    const { results } = reconcileShiftPunches({
      regions,
      punches: [
        punch("dev-in", atLocal(10, 7, 50)),
        punch("dev-out", atLocal(10, 17, 30)),
        punch("fc-in", atLocal(10, 8, 20), {
          source: ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD,
          employeeShiftId: "es-full",
          direction: ATTENDANCE_PUNCH_DIRECTION.IN,
          createdAt: atLocal(10, 18, 0),
        }),
        punch("fc-out", atLocal(10, 16, 40), {
          source: ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD,
          employeeShiftId: "es-full",
          direction: ATTENDANCE_PUNCH_DIRECTION.OUT,
          createdAt: atLocal(10, 18, 0),
        }),
      ],
      now: endOfDay,
    })

    expect(results[0].checkInPunch?.id).toBe("fc-in")
    expect(results[0].checkOutPunch?.id).toBe("fc-out")
    expect(results[0].metrics.lateMinutes).toBe(20)
    expect(results[0].metrics.earlyLeaveMinutes).toBe(20)
    expect(results[0].metrics.status).toBe(ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE)
  })
})
