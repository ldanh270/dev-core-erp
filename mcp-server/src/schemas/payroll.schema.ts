import { z } from "zod"

import { SALARY_COMPONENT_TYPES } from "../constants/entities/payroll.config.js"

// Salary Components
const ComponentTypeEnum = z.enum(SALARY_COMPONENT_TYPES)
const ComponentValueType = z.enum(["CURRENCY", "NUMBER", "PERCENTAGE"])

/** Validation schema for creating a salary addition, deduction, or info formula component. */
export const CreateSalaryComponentSchema = z
  .object({
    code: z.string().min(1).optional(),
    name: z.string().min(1),
    type: ComponentTypeEnum,
    source: z.enum(["CONSTANT", "FORMULA"]).optional(),
    valueType: ComponentValueType.optional(),
    isTaxable: z.boolean().optional(),
    formula: z.string().min(1),
    description: z.string().optional(),
  })
  .strict()

/** Validation schema for partially updating an existing salary component. */
export const UpdateSalaryComponentSchema = CreateSalaryComponentSchema.partial().strict()

/** Validation schema for dry-run HyperFormula syntax and dependency checks. */
export const ValidateFormulaSchema = z
  .object({
    formula: z.string().min(1),
    code: z.string().optional(),
  })
  .strict()

/** Validation schema for creating a payslip template from one or more salary component IDs. */
export const CreatePayslipTemplateSchema = z
  .object({
    name: z.string().min(1),
    description: z.string().optional(),
    componentIds: z.array(z.string()).min(1),
  })
  .strict()

/** Validation schema for partially updating a payslip template's metadata or components. */
export const UpdatePayslipTemplateSchema = z
  .object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    componentIds: z.array(z.string()).min(1).optional(),
  })
  .strict()

/** Validation schema for assigning a base salary and payslip template effective from a date. */
export const SetSalaryConfigSchema = z
  .object({
    templateId: z.string().min(1),
    baseSalary: z.number().min(0),
    effectiveFrom: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
    note: z.string().optional(),
  })
  .strict()

/** Validation schema for triggering a monthly payroll calculation run. */
export const GeneratePayrollSchema = z
  .object({
    periodMonth: z.number().int().min(1).max(12),
    periodYear: z.number().int().min(2000),
    name: z.string().min(1).optional(),
  })
  .strict()

/** Validation schema for automated monthly payroll generation and approval timing (days 1-28). */
export const UpdatePayrollSettingsSchema = z
  .object({
    triggerDay: z.number().int().min(1).max(28),
    triggerHour: z.number().int().min(0).max(23),
    triggerMinute: z.number().int().min(0).max(59),
    approvalDay: z.number().int().min(1).max(28),
    approvalHour: z.number().int().min(0).max(23),
    approvalMinute: z.number().int().min(0).max(59),
  })
  .refine((data) => data.approvalDay >= data.triggerDay, {
    message: "approvalDay must be greater than or equal to triggerDay",
    path: ["approvalDay"],
  })
  .strict()

/** Validation schema requiring a non-empty reason to reject a payroll run. */
export const RejectPayrollSchema = z
  .object({
    reason: z.string().min(1),
  })
  .strict()

/** Inferred input for creating a salary component. */
export type CreateSalaryComponentInput = z.infer<typeof CreateSalaryComponentSchema>

/** Inferred partial input for updating a salary component. */
export type UpdateSalaryComponentInput = z.infer<typeof UpdateSalaryComponentSchema>

/** Inferred input for validating a salary calculation formula. */
export type ValidateFormulaInput = z.infer<typeof ValidateFormulaSchema>

/** Inferred input for creating a payslip template. */
export type CreatePayslipTemplateInput = z.infer<typeof CreatePayslipTemplateSchema>

/** Inferred partial input for updating a payslip template. */
export type UpdatePayslipTemplateInput = z.infer<typeof UpdatePayslipTemplateSchema>

/** Inferred input for configuring an employee's active salary package. */
export type SetSalaryConfigInput = z.infer<typeof SetSalaryConfigSchema>

/** Inferred input for generating a monthly payroll run. */
export type GeneratePayrollInput = z.infer<typeof GeneratePayrollSchema>

/** Inferred input for updating automated payroll cron trigger settings. */
export type UpdatePayrollSettingsInput = z.infer<typeof UpdatePayrollSettingsSchema>

/** Inferred input for rejecting a pending payroll run. */
export type RejectPayrollInput = z.infer<typeof RejectPayrollSchema>
