import { ATTENDANCE_STATUS, EMPLOYEE_SHIFT_STATUS } from "@/configs/entities/attendance.config.ts"
import { SALARY_COMPONENT_TYPES } from "@/configs/entities/payroll.config.ts"
import { ATTENDANCE_TIME_RULES, WORKING_SHIFT_RULES } from "@/configs/rules/attendance.config.ts"
import { PAYROLL_DEMO } from "@/scripts/seeders/payroll-demo.config.ts"
import { evaluateFormula } from "@/utils/formula-engine.util.ts"

import { ComponentType, Prisma } from "@prisma/client"

export const payrollDemoSalaryConfigInclude = {
  template: { include: { components: { include: { component: true } } } },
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
  overtimeMinutes: number
  lateMinutes: number
  earlyLeaveMinutes: number
  totalWorkMinutes: number
  holidayDays: number
}

export interface IPayrollDemoPayslipValues extends IPayrollDemoAttendanceSummary {
  totalAdditions: number
  totalDeductions: number
  netSalary: number
  details: Array<{ componentId: string; name: string; type: ComponentType; value: number }>
}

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
        if (record.realShift?.isPaidLeave) acc.workingDays += leaveWeight
        else if (!record.realShift?.isUnpaidLeave) acc.absentDays += shiftWeight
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
    holidayDays: Math.round(summary.holidayDays * 100) / 100,
  }
}

export function createPayrollDemoPayslipValues(
  config: PayrollDemoSalaryConfig,
  attendance: IPayrollDemoAttendanceSummary,
  variables: Record<string, number>,
): IPayrollDemoPayslipValues {
  const context: Record<string, number> = {
    baseSalary: Number(config.baseSalary),
    workingDays: variables.standardWorkingDays ?? PAYROLL_DEMO.STANDARD_WORKING_DAYS,
    actualWorkingDays: attendance.workingDays,
    absentDays: attendance.absentDays,
    overtimeMinutes: attendance.overtimeMinutes,
    lateMinutes: attendance.lateMinutes,
    earlyLeaveMinutes: attendance.earlyLeaveMinutes,
    holidayDays: attendance.holidayDays,
    totalWorkMinutes: attendance.totalWorkMinutes,
    totalWorkHours: attendance.totalWorkMinutes / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR,
    ...variables,
  }
  let totalAdditions = new Prisma.Decimal(0)
  let totalDeductions = new Prisma.Decimal(0)
  const orderedComponents = [...config.template.components].sort((a, b) => {
    const aOrder = a.component.type === SALARY_COMPONENT_TYPES[0] ? 0 : 1
    const bOrder = b.component.type === SALARY_COMPONENT_TYPES[0] ? 0 : 1
    return aOrder - bOrder
  })
  const details = orderedComponents.map((templateComponent) => {
    context.totalAdditions = Number(totalAdditions)
    context.totalDeductions = Number(totalDeductions)
    const formula = templateComponent.overrideFormula ?? templateComponent.component.formula
    const value = new Prisma.Decimal(Math.max(0, evaluateFormula(formula, context)))
    if (templateComponent.component.type === SALARY_COMPONENT_TYPES[0])
      totalAdditions = totalAdditions.add(value)
    else totalDeductions = totalDeductions.add(value)
    return {
      componentId: templateComponent.component.id,
      name: templateComponent.component.name,
      type: templateComponent.component.type,
      value: Number(value.toFixed(2)),
    }
  })
  return {
    ...attendance,
    totalAdditions: Number(totalAdditions.toFixed(2)),
    totalDeductions: Number(totalDeductions.toFixed(2)),
    netSalary: Number(totalAdditions.minus(totalDeductions).toFixed(2)),
    details,
  }
}
