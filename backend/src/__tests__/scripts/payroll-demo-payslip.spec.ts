import { ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import {
  type PayrollDemoAttendanceRecord,
  summarizePayrollDemoAttendance,
} from "@/scripts/seeders/payroll-demo-payslip.util.ts"

describe("seeded payroll attendance summary", () => {
  it("does not invent a payroll attendance summary when no records exist", () => {
    expect(summarizePayrollDemoAttendance([])).toBeNull()
  })

  it("counts early departures as worked days and retains attendance totals", () => {
    const records = [
      { status: ATTENDANCE_STATUS.ON_TIME, realShift: null, totalWorkMinutes: 480 },
      {
        status: ATTENDANCE_STATUS.EARLY_LEAVE,
        realShift: null,
        totalWorkMinutes: 460,
        earlyLeaveMinutes: 20,
      },
      { status: ATTENDANCE_STATUS.ABSENT, realShift: null, totalWorkMinutes: 0 },
      {
        status: ATTENDANCE_STATUS.OVERTIME,
        realShift: null,
        totalWorkMinutes: 600,
        overtimeMinutes: 120,
      },
    ].map((record) => ({
      overtimeMinutes: 0,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      ...record,
    })) as PayrollDemoAttendanceRecord[]

    expect(summarizePayrollDemoAttendance(records)).toMatchObject({
      workingDays: 3,
      absentDays: 1,
      overtimeMinutes: 120,
      earlyLeaveMinutes: 20,
      totalWorkMinutes: 1540,
    })
  })
})
