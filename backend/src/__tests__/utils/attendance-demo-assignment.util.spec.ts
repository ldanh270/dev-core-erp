/** Regression coverage for keeping demo attendance assignments aligned with work schedules. */
import {
  buildDemoShiftSelections,
  excludePayslipPeriods,
} from "@/scripts/attendance-demo-assignment.util.ts"

it("keeps attendance unchanged for employees with a payslip in the same month and year", () => {
  const selections = [
    { employeeId: "one", shiftId: "shift", assignedDate: new Date("2026-12-15T00:00:00Z") },
    { employeeId: "one", shiftId: "shift", assignedDate: new Date("2027-01-15T00:00:00Z") },
    { employeeId: "two", shiftId: "shift", assignedDate: new Date("2026-12-15T00:00:00Z") },
  ]
  expect(excludePayslipPeriods(selections, [{ employeeId: "one", year: 2026, month: 12 }])).toEqual(
    [selections[1], selections[2]],
  )
})

describe("attendance demo assignment resolver", () => {
  const monday = new Date("2026-07-13T00:00:00.000Z")

  it("uses the employee schedule shift for the selected date", () => {
    const selections = buildDemoShiftSelections(
      [{ id: "karla" }],
      [
        {
          id: "schedule-karla",
          employeeId: "karla",
          validFrom: new Date("2026-06-01T00:00:00.000Z"),
          validTo: null,
          cycleWeeks: 1,
          days: [{ dayOfWeek: 1, weekIndex: 0, shiftId: "afternoon-shift" }],
        },
      ],
      [monday],
      "morning-shift",
    )

    expect(selections[0]).toMatchObject({
      employeeId: "karla",
      shiftId: "afternoon-shift",
      scheduleId: "schedule-karla",
    })
  })

  it("uses the fallback shift when no employee schedule exists", () => {
    const selections = buildDemoShiftSelections(
      [{ id: "employee-without-schedule" }],
      [],
      [monday],
      "morning-shift",
    )

    expect(selections[0]?.shiftId).toBe("morning-shift")
  })

  it("does not invent an assignment for a scheduled day off", () => {
    const selections = buildDemoShiftSelections(
      [{ id: "employee" }],
      [
        {
          id: "schedule",
          employeeId: "employee",
          validFrom: new Date("2026-01-01T00:00:00Z"),
          validTo: null,
          cycleWeeks: 1,
          days: [],
        },
      ],
      [monday],
      "morning-shift",
    )
    expect(selections).toEqual([])
  })

  it("does not invent an assignment when the scheduled shift is null", () => {
    const selections = buildDemoShiftSelections(
      [{ id: "employee" }],
      [
        {
          id: "schedule",
          employeeId: "employee",
          validFrom: new Date("2026-01-01T00:00:00Z"),
          validTo: null,
          cycleWeeks: 1,
          days: [{ dayOfWeek: 1, weekIndex: 0, shiftId: null }],
        },
      ],
      [monday],
      "morning-shift",
    )
    expect(selections).toEqual([])
  })

  it("resolves rotating weeks across the daylight saving transition", () => {
    const selections = buildDemoShiftSelections(
      [{ id: "employee" }],
      [
        {
          id: "schedule",
          employeeId: "employee",
          validFrom: new Date("2026-03-02T00:00:00Z"),
          validTo: null,
          cycleWeeks: 2,
          days: [{ dayOfWeek: 1, weekIndex: 1, shiftId: "week-two" }],
        },
      ],
      [new Date("2026-03-09T00:00:00Z")],
      "fallback",
    )
    expect(selections).toMatchObject([{ shiftId: "week-two", scheduleId: "schedule" }])
  })

  it("creates attendance assignments only within the employee's employment dates", () => {
    const employee = {
      id: "employee",
      startDate: new Date("2026-07-13T00:00:00Z"),
      endDate: new Date("2026-07-14T00:00:00Z"),
    }
    const selections = buildDemoShiftSelections(
      [employee],
      [],
      [
        new Date("2026-07-12T00:00:00Z"),
        monday,
        new Date("2026-07-14T00:00:00Z"),
        new Date("2026-07-15T00:00:00Z"),
      ],
      "morning-shift",
    )
    expect(
      selections.map((selection) => selection.assignedDate.toISOString().slice(0, 10)),
    ).toEqual(["2026-07-13", "2026-07-14"])
  })
})
