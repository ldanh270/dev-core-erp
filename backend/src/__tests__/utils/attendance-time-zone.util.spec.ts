/** Regression coverage for dynamic IANA timezone conversion and coordinate lookup. */
import {
  getAttendanceClockMinutes,
  getAttendanceDateOnly,
  getTimeZoneOffsetMinutes,
  suggestTimeZoneFromCoordinates,
  toAttendanceInstant,
} from "@/utils/attendance/attendance-time-zone.util.ts"

describe("attendance timezone utilities", () => {
  it("keeps an 08:00 Vietnam shift at 08:00 after database serialization", () => {
    const instant = toAttendanceInstant(
      new Date("2026-07-13T00:00:00.000Z"),
      8 * 60,
      "Asia/Ho_Chi_Minh",
    )

    expect(instant.toISOString()).toBe("2026-07-13T01:00:00.000Z")
    expect(getAttendanceClockMinutes(instant, "Asia/Ho_Chi_Minh")).toBe(8 * 60)
  })

  it("preserves late minutes in the attendance timezone", () => {
    const instant = toAttendanceInstant(
      new Date("2026-07-13T00:00:00.000Z"),
      8 * 60 + 15,
      "Asia/Ho_Chi_Minh",
    )

    expect(getAttendanceClockMinutes(instant, "Asia/Ho_Chi_Minh") - 8 * 60).toBe(15)
  })

  it("resolves dynamic offsets for Tokyo and DST transitions in America/New_York", () => {
    const winterDate = new Date("2026-01-15T00:00:00.000Z")
    const summerDate = new Date("2026-07-15T00:00:00.000Z")

    const tokyoStart = toAttendanceInstant(winterDate, 9 * 60, "Asia/Tokyo")
    expect(tokyoStart.toISOString()).toBe("2026-01-15T00:00:00.000Z")
    expect(getTimeZoneOffsetMinutes(tokyoStart, "Asia/Tokyo")).toBe(540)

    const nyWinter = toAttendanceInstant(winterDate, 9 * 60, "America/New_York")
    expect(nyWinter.toISOString()).toBe("2026-01-15T14:00:00.000Z")
    expect(getTimeZoneOffsetMinutes(nyWinter, "America/New_York")).toBe(-300)

    const nySummer = toAttendanceInstant(summerDate, 9 * 60, "America/New_York")
    expect(nySummer.toISOString()).toBe("2026-07-15T13:00:00.000Z")
    expect(getTimeZoneOffsetMinutes(nySummer, "America/New_York")).toBe(-240)
  })

  it("resolves date-only keys in the target timezone", () => {
    // 2026-07-13T18:00Z is already 2026-07-14 in Asia/Ho_Chi_Minh (+7) and Asia/Tokyo (+9)
    const instant = new Date("2026-07-13T18:00:00.000Z")
    expect(getAttendanceDateOnly(instant, "UTC").toISOString()).toBe("2026-07-13T00:00:00.000Z")
    expect(getAttendanceDateOnly(instant, "Asia/Ho_Chi_Minh").toISOString()).toBe(
      "2026-07-14T00:00:00.000Z",
    )
    expect(getAttendanceDateOnly(instant, "Asia/Tokyo").toISOString()).toBe(
      "2026-07-14T00:00:00.000Z",
    )
  })

  it("suggests IANA timezones offline from coordinates", () => {
    expect(suggestTimeZoneFromCoordinates(15.96751, 108.26052)).toBe("Asia/Ho_Chi_Minh")
    expect(suggestTimeZoneFromCoordinates(35.6762, 139.6503)).toBe("Asia/Tokyo")
  })
})
