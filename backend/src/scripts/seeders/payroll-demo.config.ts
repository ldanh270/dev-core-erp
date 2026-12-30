import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"

/** Seeds payroll only for month - 2 while keeping attendance through month - 1 for demoing generation. */
export function getPayrollDemoConfig(now: Date = new Date()) {
  const today = getAttendanceDateOnly(now)
  const year = today.getUTCFullYear()
  const month = today.getUTCMonth()
  const firstMonth = new Date(Date.UTC(year, month - 2, 1))
  const attendanceEnd = new Date(Date.UTC(year, month, 0))
  const periods = [firstMonth].map((date) => ({
    month: date.getUTCMonth() + 1,
    year: date.getUTCFullYear(),
  }))

  return {
    PAYROLL_PERIODS: periods,
    EMPLOYMENT_START: new Date("2025-01-01T00:00:00.000Z"),
    ATTENDANCE_START: firstMonth,
    ATTENDANCE_END: attendanceEnd,
    ATTENDANCE_NOTE: `Demo payroll attendance ${firstMonth.toISOString().slice(0, 10)}/${attendanceEnd.toISOString().slice(0, 10)}`,
    LEGACY_ATTENDANCE_NOTES: [
      "Demo payroll attendance 01/05-31/07/2026",
      "Demo attendance week 13-19/07/2026",
      "Demo attendance 01/06-18/07/2026",
      "Demo attendance 01/06-02/08/2026",
    ],
    DETAILED_EMPLOYEE_USERNAMES: ["hr_manager", "general_manager", "team_leader", "employee"],
    STANDARD_WORKING_DAYS: 22,
  } as const
}

export const PAYROLL_DEMO = getPayrollDemoConfig()

/** Executes the is payroll demo attendance date seeding step. */
export function isPayrollDemoAttendanceDate(date: Date): boolean {
  return date >= PAYROLL_DEMO.ATTENDANCE_START && date <= PAYROLL_DEMO.ATTENDANCE_END
}
