import type { IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import {
  buildShiftRegions,
  hasOverlappingShifts,
  resolveRegionForInstant,
} from "@/utils/attendance/attendance-shift-regions.util.ts"

function atLocal(day: number, hour: number, minute = 0) {
  return new Date(Date.UTC(2026, 11, day, hour - 7, minute))
}

function dateOnly(day: number) {
  return new Date(Date.UTC(2026, 11, day))
}

const morningShift: IAttendanceShiftDTO = {
  id: "s-am",
  name: "Morning",
  startTime: 8 * 60,
  endTime: 12 * 60,
}
const afternoonShift: IAttendanceShiftDTO = {
  id: "s-pm",
  name: "Afternoon",
  startTime: 13 * 60,
  endTime: 17 * 60,
}
const fullDayShift: IAttendanceShiftDTO = {
  id: "s-full",
  name: "Full Day",
  startTime: 8 * 60,
  endTime: 17 * 60,
  breakStartTime: 12 * 60,
  breakEndTime: 13 * 60,
}
const nightShift: IAttendanceShiftDTO = {
  id: "s-night",
  name: "Night",
  startTime: 22 * 60,
  endTime: 6 * 60,
}

describe("attendance-shift-regions.util", () => {
  it("splits two same-day shifts at their exact midpoint (12:30)", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-am", date: dateOnly(10), shift: morningShift },
      { employeeShiftId: "es-pm", date: dateOnly(10), shift: afternoonShift },
    ])

    expect(regions[0].regionStart).toEqual(atLocal(10, 0, 0))
    expect(regions[0].regionEnd).toEqual(atLocal(10, 12, 30))
    expect(regions[1].regionStart).toEqual(atLocal(10, 12, 30))
    expect(regions[1].regionEnd).toEqual(atLocal(11, 0, 0))

    expect(resolveRegionForInstant(atLocal(10, 12, 29), regions)?.employeeShiftId).toBe("es-am")
    expect(resolveRegionForInstant(atLocal(10, 12, 30), regions)?.employeeShiftId).toBe("es-pm")
  })

  it("splits an overnight shift and the following morning shift at 07:00", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-night", date: dateOnly(10), shift: nightShift },
      { employeeShiftId: "es-day", date: dateOnly(11), shift: fullDayShift },
    ])

    expect(regions[0].regionEnd).toEqual(atLocal(11, 7, 0))
    expect(regions[1].regionStart).toEqual(atLocal(11, 7, 0))

    expect(resolveRegionForInstant(atLocal(11, 6, 30), regions)?.employeeShiftId).toBe("es-night")
    expect(resolveRegionForInstant(atLocal(11, 7, 50), regions)?.employeeShiftId).toBe("es-day")
  })

  it("preserves day-off gaps so punches on unscheduled days return null", () => {
    const regions = buildShiftRegions([
      { employeeShiftId: "es-d1", date: dateOnly(10), shift: fullDayShift },
      { employeeShiftId: "es-d3", date: dateOnly(12), shift: fullDayShift },
    ])

    expect(regions[0].regionEnd).toEqual(atLocal(11, 0, 0))
    expect(regions[1].regionStart).toEqual(atLocal(12, 0, 0))
    expect(resolveRegionForInstant(atLocal(11, 9, 0), regions)).toBeNull()
  })

  it("handles adjacent shifts without gap (12:00 goes to second shift)", () => {
    const regions = buildShiftRegions([
      {
        employeeShiftId: "es-1",
        date: dateOnly(10),
        shift: { startTime: 8 * 60, endTime: 12 * 60 },
      },
      {
        employeeShiftId: "es-2",
        date: dateOnly(10),
        shift: { startTime: 12 * 60, endTime: 16 * 60 },
      },
    ])

    expect(resolveRegionForInstant(atLocal(10, 11, 59), regions)?.employeeShiftId).toBe("es-1")
    expect(resolveRegionForInstant(atLocal(10, 12, 0), regions)?.employeeShiftId).toBe("es-2")
  })

  it("detects overlapping shifts accurately", () => {
    expect(
      hasOverlappingShifts([
        {
          employeeShiftId: "a",
          date: dateOnly(10),
          shift: { startTime: 8 * 60, endTime: 13 * 60 },
        },
        {
          employeeShiftId: "b",
          date: dateOnly(10),
          shift: { startTime: 12 * 60, endTime: 17 * 60 },
        },
      ]),
    ).toBe(true)

    expect(
      hasOverlappingShifts([
        { employeeShiftId: "a", date: dateOnly(10), shift: morningShift },
        {
          employeeShiftId: "b",
          date: dateOnly(10),
          shift: { startTime: 12 * 60, endTime: 16 * 60 },
        },
      ]),
    ).toBe(false)
  })
})
