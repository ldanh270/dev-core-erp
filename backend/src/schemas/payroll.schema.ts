import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  PAYROLL_SCOPE_TYPE,
  PAYROLL_SCOPE_TYPES,
  SALARY_COMPONENT_TYPES,
  SALARY_COMPONENT_VALUE_TYPES,
} from "@/configs/entities/payroll.config.ts"

import { EmployeeType, WorkScheduleType } from "@prisma/client"
import { z } from "zod"

const EMPLOYEE_TYPE_VALUES = [
  EmployeeType.FULL_TIME,
  EmployeeType.PART_TIME,
  EmployeeType.CONTRACTOR,
  EmployeeType.INTERN,
] as const

const WORK_SCHEDULE_TYPE_VALUES = [
  WorkScheduleType.FULL_TIME,
  WorkScheduleType.PART_TIME,
] as const

const NON_SYSTEM_SOURCES = [COMPONENT_SOURCE.CONSTANT, COMPONENT_SOURCE.FORMULA] as const
const ADJUSTMENT_COMPONENT_TYPES = [COMPONENT_TYPE.ADDITION, COMPONENT_TYPE.DEDUCTION] as const

export const payrollScopeTargetsSchema = z.object({
  positionIds: z.array(z.string().min(1)).optional(),
  employeeTypes: z.array(z.enum(EMPLOYEE_TYPE_VALUES)).optional(),
  workScheduleTypes: z.array(z.enum(WORK_SCHEDULE_TYPE_VALUES)).optional(),
  employeeIds: z.array(z.string().min(1)).optional(),
})

export const payrollScopeFieldsSchema = z.object({
  scopeType: z.enum(PAYROLL_SCOPE_TYPES).default(PAYROLL_SCOPE_TYPE.ALL),
  targets: payrollScopeTargetsSchema.optional(),
})

// ── EmployeeSalaryConfig ─────────────────────────────────────────────────────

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

// ── SalaryComponent ──────────────────────────────────────────────────────────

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
  source: z.enum(NON_SYSTEM_SOURCES).optional(),
  valueType: z.enum(SALARY_COMPONENT_VALUE_TYPES).optional(),
  formula: z.string().trim().min(1, "Formula is required"),
  isTaxable: z.boolean().optional(),
  description: z.string().optional(),
})

export const updateSalaryComponentSchema = createSalaryComponentSchema
  .omit({ code: true })
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  })

export const validateFormulaSchema = z.object({
  formula: z.string().trim().min(1, "Formula is required"),
  code: z.string().trim().optional(),
})

// ── PayslipTemplate ──────────────────────────────────────────────────────────

export const createPayslipTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required"),
  description: z.string().optional(),
  defaultForType: z.enum(EMPLOYEE_TYPE_VALUES).nullable().optional(),
  defaultForSchedule: z.enum(WORK_SCHEDULE_TYPE_VALUES).nullable().optional(),
  isDefault: z.boolean().optional(),
  components: z.array(
    z.object({
      componentId: z.string().min(1, "Component ID is required"),
      displayName: z.string().trim().nullable().optional(),
      overrideFormula: z
        .string()
        .nullable()
        .optional()
        .transform((v) => {
          const trimmed = v?.trim()
          return trimmed ? trimmed : null
        }),
      sortOrder: z.number().int().min(0).optional(),
    }),
  ),
})

export const updatePayslipTemplateSchema = createPayslipTemplateSchema.partial().extend({
  isActive: z.boolean().optional(),
})

// ── Payroll Core ─────────────────────────────────────────────────────────────

export const previewEligibleEmployeesSchema = payrollScopeFieldsSchema.extend({
  month: z.coerce.number().int().min(1, "Month must be 1..12").max(12, "Month must be 1..12"),
  year: z.coerce.number().int().min(2000, "Year must be >= 2000").max(2100, "Year must be <= 2100"),
})

export const generatePayrollSchema = previewEligibleEmployeesSchema.extend({
  name: z
    .string()
    .optional()
    .transform((v) => {
      const trimmed = v?.trim()
      return trimmed ? trimmed : undefined
    }),
})

export const updateColumnFormulaSchema = z.object({
  formula: z
    .string()
    .nullable()
    .transform((v) => {
      if (v === null) return null
      const trimmed = v.trim()
      return trimmed ? trimmed : null
    }),
  reason: z.string().trim().min(5, "Vui lòng nhập lý do tối thiểu 5 ký tự"),
})

export const updateCellFormulaSchema = updateColumnFormulaSchema

export const recalculatePayrollSchema = z.object({
  employeeIds: z.array(z.string().min(1)).optional(),
  resetOverrides: z.boolean().optional(),
  reason: z.string().trim().min(5, "Vui lòng nhập lý do tối thiểu 5 ký tự"),
})

export const rejectPayrollSchema = z.object({
  reason: z.string().trim().min(3, "Vui lòng nhập lý do từ chối"),
})

// ── Payroll Adjustments (Apply) ──────────────────────────────────────────────

export const createPayrollAdjustmentSchema = payrollScopeFieldsSchema.extend({
  code: z
    .string()
    .optional()
    .transform((v) => {
      const trimmed = v?.trim()
      return trimmed ? trimmed : undefined
    }),
  name: z.string().trim().min(1, "Tên khoản phát sinh là bắt buộc"),
  periodMonth: z.coerce.number().int().min(1).max(12),
  periodYear: z.coerce.number().int().min(2000).max(2100),
  type: z.enum(ADJUSTMENT_COMPONENT_TYPES),
  isTaxable: z.boolean().optional(),
  formula: z.string().trim().min(1, "Số tiền hoặc công thức Excel là bắt buộc"),
  reason: z.string().trim().min(3, "Vui lòng nhập lý do áp dụng"),
})

export const updatePayrollAdjustmentSchema = createPayrollAdjustmentSchema
  .omit({ code: true })
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  })

// ── Salary Advances ──────────────────────────────────────────────────────────

export const createPersonalAdvanceSchema = z.object({
  amount: z.coerce.number().positive("Số tiền tạm ứng phải lớn hơn 0"),
  deductStartMonth: z.coerce.number().int().min(1).max(12),
  deductStartYear: z.coerce.number().int().min(2000).max(2100),
  reason: z.string().trim().min(3, "Vui lòng nhập lý do tạm ứng"),
})

export const createAdvanceBatchSchema = payrollScopeFieldsSchema.extend({
  name: z.string().trim().min(1, "Tên đợt tạm ứng là bắt buộc"),
  deductStartMonth: z.coerce.number().int().min(1).max(12),
  deductStartYear: z.coerce.number().int().min(2000).max(2100),
  formula: z.string().trim().min(1, "Số tiền hoặc công thức Excel là bắt buộc"),
  reason: z.string().trim().min(3, "Vui lòng nhập lý do đợt tạm ứng"),
  autoApproveAndDisburse: z.boolean().optional(),
})

export const rejectAdvanceSchema = z.object({
  reason: z.string().trim().min(3, "Vui lòng nhập lý do từ chối"),
})

export const settleOutsideAdvanceSchema = z.object({
  reason: z.string().trim().min(5, "Vui lòng nhập lý do tất toán ngoài bảng lương"),
})

export type AssignSalaryConfigSchemaType = z.infer<typeof assignSalaryConfigSchema>
export type BulkAssignSalaryTemplateSchemaType = z.infer<typeof bulkAssignSalaryTemplateSchema>
