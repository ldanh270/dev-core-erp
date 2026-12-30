import {
  LEAVE_ADJUSTMENT_TYPE_VALUES,
  LEAVE_BALANCE_PAGINATION,
} from "@/configs/entities/leave.config.ts"

import { EmployeeType } from "@prisma/client"
import { z } from "zod"

const EMPLOYEE_TYPE_VALUES = [
  EmployeeType.FULL_TIME,
  EmployeeType.PART_TIME,
  EmployeeType.CONTRACTOR,
  EmployeeType.INTERN,
] as const

/** Zod query schema validating optional calendar year selection for leave balance endpoints. */
export const leaveYearQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
})

export const listLeaveBalancesQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  page: z.coerce.number().int().min(1).default(LEAVE_BALANCE_PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(LEAVE_BALANCE_PAGINATION.MAX_PAGE_SIZE)
    .default(LEAVE_BALANCE_PAGINATION.DEFAULT_PAGE_SIZE),
  search: z.string().trim().max(100).optional(),
})

export const updateLeavePolicySchema = z.object({
  annualQuotaDays: z.coerce.number().min(0).max(365),
  quotaFormula: z.string().trim().min(1).max(500),
  carryOverEnabled: z.boolean(),
  maxCarryOverDays: z.coerce.number().min(0).max(365).nullable().optional(),
  carryOverFormula: z.string().trim().min(1).max(500),
  carryOverExpiryMonth: z.coerce.number().int().min(1).max(12).nullable().optional(),
  eligibleEmployeeTypes: z.array(z.enum(EMPLOYEE_TYPE_VALUES)).min(1),
  allowBackdatedLeave: z.boolean(),
  maxBackdateDays: z.coerce.number().int().min(0).max(365),
  cutoffMinutesBeforeShift: z.coerce.number().int().min(0).max(1440),
})

export const previewLeaveFormulaSchema = z.object({
  kind: z.enum(["QUOTA", "CARRY_OVER"]),
  formula: z.string().trim().min(1).max(500),
  annualQuotaDays: z.coerce.number().min(0).max(365).optional(),
  maxCarryOverDays: z.coerce.number().min(0).max(365).nullable().optional(),
  hireDate: z.string().optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  prevRemaining: z.coerce.number().min(0).max(365).optional(),
  employeeType: z.enum(EMPLOYEE_TYPE_VALUES).optional(),
  eligibleEmployeeTypes: z.array(z.enum(EMPLOYEE_TYPE_VALUES)).optional(),
})

export const createLeaveAdjustmentSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  days: z.coerce.number().refine((v) => v !== 0 && Number.isFinite(v), {
    message: "Adjustment days must be non-zero",
  }),
  type: z.enum(LEAVE_ADJUSTMENT_TYPE_VALUES),
  reason: z.string().trim().min(1).max(500),
  payrollYear: z.coerce.number().int().min(2000).max(2100).nullable().optional(),
  payrollMonth: z.coerce.number().int().min(1).max(12).nullable().optional(),
})
