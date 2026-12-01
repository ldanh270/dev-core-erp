/** Resolves demo EmployeeShift assignments from the same recurring schedules shown in the UI. */
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import type { ISchedulePattern } from "@/utils/schedule.util.ts"

interface IDemoEmployee {
  id: string
  startDate?: Date | null
  endDate?: Date | null
}

interface IDemoSchedule extends ISchedulePattern {
  id: string
  employeeId: string
  validFrom: Date
  validTo: Date | null
}

export interface IDemoShiftSelection {
  employeeId: string
  shiftId: string
  assignedDate: Date
  scheduleId?: string
}

/** Preserve attendance for employee periods that already have payslips. */
export function excludePayslipPeriods<T extends IDemoShiftSelection>(
  selections: T[],
  periods: Array<{ employeeId: string; year: number; month: number }>,
): T[] {
  const protectedPeriods = new Set(
    periods.map(({ employeeId, year, month }) => `${employeeId}:${year}:${month}`),
  )
  return selections.filter(
    ({ employeeId, assignedDate }) =>
      !protectedPeriods.has(
        `${employeeId}:${assignedDate.getUTCFullYear()}:${assignedDate.getUTCMonth() + 1}`,
      ),
  )
}

/** Stable composite key for matching script-owned employee shift assignments. */
export function demoAssignmentKey(employeeId: string, assignedDate: Date, shiftId: string): string {
  return `${employeeId}:${assignedDate.toISOString().slice(0, 10)}:${shiftId}`
}

function resolveDemoShift(schedule: IDemoSchedule | undefined, date: Date) {
  if (!schedule) return null
  const dateStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  const validFrom = schedule.validFrom
  const scheduleStart = Date.UTC(
    validFrom.getUTCFullYear(),
    validFrom.getUTCMonth(),
    validFrom.getUTCDate(),
  )
  const cycleWeeks = Math.max(schedule.cycleWeeks ?? 1, 1)
  const daysSinceStart = Math.floor(
    (dateStart - scheduleStart) / ATTENDANCE_TIME_RULES.MILLISECONDS_PER_DAY,
  )
  const week = Math.floor(daysSinceStart / 7)
  const weekIndex = ((week % cycleWeeks) + cycleWeeks) % cycleWeeks
  return (
    schedule.days?.find(
      (day) => day.dayOfWeek === date.getUTCDay() && (day.weekIndex ?? 0) === weekIndex,
    ) ?? null
  )
}

/** Uses the latest valid employee schedule for each date, with one explicit fallback shift. */
export function buildDemoShiftSelections(
  employees: IDemoEmployee[],
  schedules: IDemoSchedule[],
  dates: Date[],
  fallbackShiftId: string,
): IDemoShiftSelection[] {
  const schedulesByEmployee = new Map<string, IDemoSchedule[]>()
  for (const schedule of schedules) {
    const employeeSchedules = schedulesByEmployee.get(schedule.employeeId) ?? []
    employeeSchedules.push(schedule)
    schedulesByEmployee.set(schedule.employeeId, employeeSchedules)
  }

  return employees.flatMap((employee) =>
    dates
      .filter(
        (assignedDate) =>
          (!employee.startDate || assignedDate >= employee.startDate) &&
          (!employee.endDate || assignedDate <= employee.endDate),
      )
      .flatMap((assignedDate) => {
        const assignedTime = assignedDate.getTime()
        const schedule = schedulesByEmployee
          .get(employee.id)
          ?.find(
            (candidate) =>
              candidate.validFrom.getTime() <= assignedTime &&
              (!candidate.validTo || candidate.validTo.getTime() >= assignedTime),
          )
        const resolvedShift = resolveDemoShift(schedule, assignedDate)
        if (schedule && !resolvedShift?.shiftId) return []

        return [
          {
            employeeId: employee.id,
            shiftId: resolvedShift?.shiftId ?? fallbackShiftId,
            assignedDate,
            scheduleId: schedule?.id,
          },
        ]
      }),
  )
}
