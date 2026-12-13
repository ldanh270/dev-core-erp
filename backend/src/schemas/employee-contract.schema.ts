import {
  CONTRACT_STATUS_VALUES,
  CONTRACT_TYPES,
} from "@/configs/entities/employee-contract.config.ts"

import { z } from "zod"

/** Validation schema for an individual contract allowance line item. */
const allowanceItemSchema = z.object({
  type: z.string().trim().min(1, "Allowance type is required"),
  value: z.number().finite().nonnegative("Allowance value must be non-negative"),
  isTaxable: z.boolean(),
})

/** Validation schema for creating a new employee contract (`POST /api/employee-contracts`). */
export const createContractSchema = z.object({
  employeeId: z.string().trim().min(1, "employeeId is required"),
  contractType: z.enum(CONTRACT_TYPES),
  contractNumber: z.string().trim().min(1, "contractNumber is required"),
  title: z.string().trim().optional(),
  signedDate: z.string().trim().optional(),
  startDate: z.string().trim().min(1, "startDate is required"),
  endDate: z.string().trim().optional(),
  trialEndDate: z.string().trim().optional(),
  salary: z.number().finite().nonnegative("salary must be non-negative"),
  currency: z.string().trim().min(1).optional(),
  allowances: z.array(allowanceItemSchema).optional(),
  attachments: z.array(z.string().trim().min(1)).optional(),
  probationSalary: z.number().finite().nonnegative().optional(),
  probationSalaryRate: z.number().finite().min(0).max(100).optional(),
  note: z.string().optional(),
})

/** Validation schema for partially updating an employee contract (`PATCH /api/employee-contracts/:id`). */
export const updateContractSchema = z.object({
  contractType: z.enum(CONTRACT_TYPES).optional(),
  contractNumber: z.string().trim().min(1).optional(),
  title: z.string().trim().optional(),
  signedDate: z.string().trim().optional(),
  startDate: z.string().trim().min(1).optional(),
  endDate: z.string().trim().optional(),
  trialEndDate: z.string().trim().optional(),
  salary: z.number().finite().nonnegative().optional(),
  currency: z.string().trim().min(1).optional(),
  allowances: z.array(allowanceItemSchema).optional(),
  attachments: z.array(z.string().trim().min(1)).optional(),
  probationSalary: z.number().finite().nonnegative().optional(),
  probationSalaryRate: z.number().finite().min(0).max(100).optional(),
  note: z.string().optional(),
  status: z.enum(CONTRACT_STATUS_VALUES).optional(),
})

/** Validation schema for terminating an active employee contract (`POST /api/employee-contracts/:id/terminate`). */
export const terminateContractSchema = z.object({
  terminationReason: z.string().trim().min(1, "terminationReason is required"),
  terminationDate: z.string().trim().optional(),
})

/** Validation schema for renewing an employee contract (`POST /api/employee-contracts/:id/renew`). */
export const renewContractSchema = z.object({
  newContract: createContractSchema,
})
