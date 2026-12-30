import { ATTENDANCE_STATUS, EMPLOYEE_SHIFT_STATUS } from "@/configs/entities/attendance.config.ts"
import { SYSTEM_COMPONENT_CODE } from "@/configs/entities/payroll.config.ts"
import { ATTENDANCE_TIME_RULES, WORKING_SHIFT_RULES } from "@/configs/rules/attendance.config.ts"
import {
  type IPayrollComponentNodeInput,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"

import { ComponentType, Prisma } from "@prisma/client"

export const payrollDemoSalaryConfigInclude = {
  template: {
    include: {
      components: {
        include: { component: true },
        orderBy: { sortOrder: "asc" as const },
      },
    },
  },
} satisfies Prisma.EmployeeSalaryConfigInclude

export type PayrollDemoSalaryConfig = Prisma.EmployeeSalaryConfigGetPayload<{
  include: typeof payrollDemoSalaryConfigInclude
}>

export type PayrollDemoAttendanceRecord = Prisma.AttendanceRecordGetPayload<{
  include: { realShift: true }
}> & {
  employeeShift?: { shift?: { workDayValue?: Prisma.Decimal | number | null } | null } | null
}

export interface IPayrollDemoAttendanceSummary {
  workingDays: number
  absentDays: number
  paidLeaveDays: number
  unpaidLeaveDays: number
  overtimeMinutes: number
  lateMinutes: number
  earlyLeaveMinutes: number
  totalWorkMinutes: number
  holidayDays: number
}

export interface IPayrollDemoPayslipDetailDraft {
  componentId: string
  code: string
  name: string
  type: ComponentType
  isTaxable: boolean
  formulaUsed: string
  value: number
}

export interface IPayrollDemoPayslipValues extends IPayrollDemoAttendanceSummary {
  totalAdditions: number
  totalTaxableIncome: number
  totalDeductions: number
  netSalary: number
  totalAdvanceDeducted: number
  takeHomePay: number
  systemContextSnapshot: Record<string, number>
  details: IPayrollDemoPayslipDetailDraft[]
}

/** Executes the summarize payroll demo attendance seeding step. */
export function summarizePayrollDemoAttendance(
  records: PayrollDemoAttendanceRecord[],
): IPayrollDemoAttendanceSummary | null {
  if (records.length === 0) return null
  const summary = records.reduce<IPayrollDemoAttendanceSummary>(
    (acc, record) => {
      const parsedWeight = Number(
        record.employeeShift?.shift?.workDayValue ?? WORKING_SHIFT_RULES.DEFAULT_WORK_DAY_VALUE,
      )
      const shiftWeight =
        Number.isFinite(parsedWeight) && parsedWeight > 0
          ? parsedWeight
          : WORKING_SHIFT_RULES.DEFAULT_WORK_DAY_VALUE

      if (
        record.status === ATTENDANCE_STATUS.ON_TIME ||
        record.status === ATTENDANCE_STATUS.LATE ||
        record.status === ATTENDANCE_STATUS.EARLY_LEAVE ||
        record.status === ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE ||
        record.status === ATTENDANCE_STATUS.OVERTIME
      ) {
        acc.workingDays += shiftWeight
      }
      if (record.status === ATTENDANCE_STATUS.ABSENT) {
        const leaveWeight = Number(record.realShift?.leaveWorkDayValue ?? shiftWeight)
        if (record.realShift?.isPaidLeave) {
          acc.paidLeaveDays += leaveWeight
          acc.workingDays += leaveWeight
        } else if (record.realShift?.isUnpaidLeave) {
          acc.unpaidLeaveDays += leaveWeight
        } else {
          acc.absentDays += shiftWeight
        }
      }
      if (record.status === (EMPLOYEE_SHIFT_STATUS.HOLIDAY_PENDING as string))
        acc.holidayDays += shiftWeight
      acc.overtimeMinutes += record.overtimeMinutes
      acc.lateMinutes += record.lateMinutes
      acc.earlyLeaveMinutes += record.earlyLeaveMinutes
      acc.totalWorkMinutes += record.totalWorkMinutes
      return acc
    },
    {
      workingDays: 0,
      absentDays: 0,
      paidLeaveDays: 0,
      unpaidLeaveDays: 0,
      overtimeMinutes: 0,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      totalWorkMinutes: 0,
      holidayDays: 0,
    },
  )

  return {
    ...summary,
    workingDays: Math.round(summary.workingDays * 100) / 100,
    absentDays: Math.round(summary.absentDays * 100) / 100,
    paidLeaveDays: Math.round(summary.paidLeaveDays * 100) / 100,
    unpaidLeaveDays: Math.round(summary.unpaidLeaveDays * 100) / 100,
    holidayDays: Math.round(summary.holidayDays * 100) / 100,
  }
}

/** Executes the create payroll demo payslip values seeding step. */
export function createPayrollDemoPayslipValues(
  config: PayrollDemoSalaryConfig,
  attendance: IPayrollDemoAttendanceSummary,
  allActiveComponents: readonly IPayrollComponentNodeInput[],
): IPayrollDemoPayslipValues {
  const systemContext: Record<string, number> = {
    [SYSTEM_COMPONENT_CODE.BASE_SALARY]: Number(config.baseSalary),
    [SYSTEM_COMPONENT_CODE.ACTUAL_WORKING_DAYS]: attendance.workingDays,
    [SYSTEM_COMPONENT_CODE.ABSENT_DAYS]: attendance.absentDays,
    [SYSTEM_COMPONENT_CODE.PAID_LEAVE_DAYS]: attendance.paidLeaveDays,
    [SYSTEM_COMPONENT_CODE.UNPAID_LEAVE_DAYS]: attendance.unpaidLeaveDays,
    [SYSTEM_COMPONENT_CODE.ENCASHED_LEAVE_DAYS]: 0,
    [SYSTEM_COMPONENT_CODE.OVERTIME_MINUTES]: attendance.overtimeMinutes,
    [SYSTEM_COMPONENT_CODE.LATE_MINUTES]: attendance.lateMinutes,
    [SYSTEM_COMPONENT_CODE.EARLY_LEAVE_MINUTES]: attendance.earlyLeaveMinutes,
    [SYSTEM_COMPONENT_CODE.HOLIDAY_DAYS]: attendance.holidayDays,
    [SYSTEM_COMPONENT_CODE.TOTAL_WORK_MINUTES]: attendance.totalWorkMinutes,
    [SYSTEM_COMPONENT_CODE.TOTAL_WORK_HOURS]:
      attendance.totalWorkMinutes / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR,
    [SYSTEM_COMPONENT_CODE.PART_TIME_REGULAR_PAY]: 0,
    [SYSTEM_COMPONENT_CODE.PART_TIME_OVERTIME_PAY]: 0,
    [SYSTEM_COMPONENT_CODE.PART_TIME_TOTAL_HOURS]: 0,
    [SYSTEM_COMPONENT_CODE.PART_TIME_OVERTIME_HOURS]: 0,
  }

  const visibleCodes = new Set(config.template.components.map((tc) => tc.component.code))
  const overrides = new Map<string, string>()
  for (const tc of config.template.components) {
    if (tc.overrideFormula) overrides.set(tc.component.code, tc.overrideFormula)
  }

  const evaluated = formulaEngineService.evaluateTwoPassPayroll({
    systemContext,
    components: allActiveComponents,
    visibleComponentCodes: visibleCodes,
    componentOverrides: overrides,
  })

  const details: IPayrollDemoPayslipDetailDraft[] = config.template.components.map((tc) => ({
    componentId: tc.component.id,
    code: tc.component.code,
    name: tc.displayName ?? tc.component.name,
    type: tc.component.type,
    isTaxable: tc.component.isTaxable,
    formulaUsed: tc.overrideFormula ?? tc.component.formula,
    value: Math.max(0, evaluated.values.get(tc.component.code) ?? 0),
  }))

  return {
    ...attendance,
    totalAdditions: evaluated.totalAdditions,
    totalTaxableIncome: evaluated.totalTaxableIncome,
    totalDeductions: evaluated.totalDeductions,
    netSalary: evaluated.netSalary,
    totalAdvanceDeducted: 0,
    takeHomePay: evaluated.netSalary,
    systemContextSnapshot: systemContext,
    details,
  }
}
