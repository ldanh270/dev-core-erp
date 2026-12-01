import { getSeedEmployeeShiftDates } from "@/scripts/seeders/employee-shift-seed-dates.util.ts"

describe("seed employee shift dates", () => {
  it("uses Vietnamese calendar dates across the year boundary", () => {
    const dates = getSeedEmployeeShiftDates(new Date("2026-12-31T18:30:00.000Z"))
    expect(dates[0].toISOString()).toBe("2026-10-01T00:00:00.000Z")
    expect(dates.at(-1)?.toISOString()).toBe("2027-01-01T00:00:00.000Z")
    expect(dates.every((date) => date.getUTCHours() === 0)).toBe(true)
    expect(dates.at(-1)?.getUTCDay()).toBe(5)
  })

  it("does not advance to a new month before Vietnamese midnight", () => {
    const dates = getSeedEmployeeShiftDates(new Date("2026-12-31T16:59:00.000Z"))
    expect(dates[0].toISOString()).toBe("2026-09-01T00:00:00.000Z")
    expect(dates.at(-1)?.toISOString()).toBe("2026-12-31T00:00:00.000Z")
  })
})
