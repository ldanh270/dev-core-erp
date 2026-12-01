import { getPayrollDemoConfig } from "@/scripts/seeders/payroll-demo.config.ts"

it("uses the two completed months in the attendance timezone", () => {
  const config = getPayrollDemoConfig(new Date("2026-11-30T17:00:00.000Z"))
  expect(config.PAYROLL_PERIODS).toEqual([
    { month: 10, year: 2026 },
    { month: 11, year: 2026 },
  ])
  expect(config.ATTENDANCE_START.toISOString()).toBe("2026-10-01T00:00:00.000Z")
  expect(config.ATTENDANCE_END.toISOString()).toBe("2026-11-30T00:00:00.000Z")
})

it("resolves the local calendar date before choosing completed months", () => {
  expect(getPayrollDemoConfig(new Date("2026-11-30T16:59:59.000Z")).PAYROLL_PERIODS).toEqual([
    { month: 9, year: 2026 },
    { month: 10, year: 2026 },
  ])
})

it("preserves each period's year across a new year", () => {
  expect(getPayrollDemoConfig(new Date("2026-12-31T17:00:00.000Z")).PAYROLL_PERIODS).toEqual([
    { month: 11, year: 2026 },
    { month: 12, year: 2026 },
  ])
  const config = getPayrollDemoConfig(new Date("2027-01-31T17:00:00.000Z"))
  expect(config.PAYROLL_PERIODS).toEqual([
    { month: 12, year: 2026 },
    { month: 1, year: 2027 },
  ])
  expect(config.ATTENDANCE_START.toISOString()).toBe("2026-12-01T00:00:00.000Z")
  expect(config.ATTENDANCE_END.toISOString()).toBe("2027-01-31T00:00:00.000Z")
})

it("uses the actual last day of February in a leap year", () => {
  const config = getPayrollDemoConfig(new Date("2028-03-01T01:00:00.000Z"))
  expect(config.PAYROLL_PERIODS).toEqual([
    { month: 1, year: 2028 },
    { month: 2, year: 2028 },
  ])
  expect(config.ATTENDANCE_END.toISOString()).toBe("2028-02-29T00:00:00.000Z")
})
