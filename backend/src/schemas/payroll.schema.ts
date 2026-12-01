import {
  SALARY_COMPONENT_TYPES,
  SALARY_COMPONENT_VALUE_TYPES,
} from "@/configs/entities/payroll.config.ts"

import { z } from "zod"

export const assignSalaryConfigSchema = z.object({
  templateId: z.string().min(1, "Template ID is required"),
  baseSalary: z.number().min(0, "Base salary must be non-negative"),
  effectiveFrom: z.coerce.date(),
  note: z.string().optional(),
})

export const bulkAssignSalaryTemplateSchema = z.object({
  employeeIds: z.array(z.string().min(1)).min(1, "At least one employee is required"),
  templateId: z.string().min(1, "Template ID is required"),
  defaultBaseSalary: z.number().min(0, "Default base salary must be non-negative"),
  effectiveFrom: z.coerce.date(),
  note: z.string().optional(),
})

export const createSalaryComponentSchema = z.object({
  code: z
    .string()
    .optional()
    .transform((v) => {
      const trimmed = v?.trim()
      return trimmed ? trimmed : undefined
    }),
  name: z.string().trim().min(1, "Component name is required"),
  type: z.enum(SALARY_COMPONENT_TYPES),
  valueType: z.enum(SALARY_COMPONENT_VALUE_TYPES).optional(),
  formula: z.string().trim().min(1, "Formula is required"),
  description: z.string().optional(),
})

export const updateSalaryComponentSchema = createSalaryComponentSchema
  .omit({ code: true })
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  })

export const generatePayrollSchema = z.object({
  month: z.coerce.number().int().min(1, "Month must be 1..12").max(12, "Month must be 1..12"),
  year: z.coerce
    .number()
    .int()
    .min(2000, "Year must be >= 2000")
    .max(2100, "Year must be <= 2100"),
  name: z
    .string()
    .optional()
    .transform((v) => {
      const trimmed = v?.trim()
      return trimmed ? trimmed : undefined
    }),
})

export const createPayslipTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required"),
  description: z.string().optional(),
  components: z.array(
    z.object({
      componentId: z.string().min(1, "Component ID is required"),
      overrideFormula: z.string().optional(),
    }),
  ),
})

export const updatePayslipTemplateSchema = createPayslipTemplateSchema.partial().extend({
  isActive: z.boolean().optional(),
})

export type AssignSalaryConfigSchemaType = z.infer<typeof assignSalaryConfigSchema>
export type BulkAssignSalaryTemplateSchemaType = z.infer<typeof bulkAssignSalaryTemplateSchema>
