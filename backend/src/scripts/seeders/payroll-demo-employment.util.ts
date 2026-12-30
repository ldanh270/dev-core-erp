import {
  CONTRACT_STATUS,
  type IContractStatus,
} from "@/configs/entities/employee-contract.config.ts"

import { Prisma } from "@prisma/client"

/** Executes the get demo contract end date seeding step. */
export function getDemoContractEndDate(attendanceEnd: Date): Date {
  return new Date(Date.UTC(attendanceEnd.getUTCFullYear() + 1, 11, 31))
}

/** Executes the get demo contract terms seeding step. */
export function getDemoContractTerms(
  isFreshSeed: boolean,
  configuredSalary: Prisma.Decimal | number | undefined,
  fallbackSalary: number,
  fallbackStatus: IContractStatus,
) {
  return {
    salary: configuredSalary ?? fallbackSalary,
    status: isFreshSeed ? CONTRACT_STATUS.ACTIVE : fallbackStatus,
  }
}

/** Executes the get demo schedule days seeding step. */
export function getDemoScheduleDays(
  primaryShiftId: string,
  saturdayShiftId: string | undefined,
  isFreshSeed: boolean,
) {
  return [
    ...[1, 2, 3, 4, 5].map((dayOfWeek) => ({ dayOfWeek, shiftId: primaryShiftId })),
    ...(!isFreshSeed && saturdayShiftId ? [{ dayOfWeek: 6, shiftId: saturdayShiftId }] : []),
  ]
}
