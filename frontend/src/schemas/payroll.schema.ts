import { i18n } from "@/i18n"

import { z } from "zod"

export const createPayslipTemplateSchema = z.object({
  name: z
    .string()
    .min(2, { error: () => i18n.t("payroll:managementPayslips.schema.templateNameMin") })
    .max(255),
  description: z.string().optional(),
  defaultForType: z.string().nullable().optional(),
  defaultForSchedule: z.string().nullable().optional(),
  isDefault: z.boolean().optional(),
  components: z
    .array(
      z.object({
        componentId: z
          .string()
          .min(1, { error: () => i18n.t("payroll:managementPayslips.schema.componentRequired") }),
        overrideFormula: z.string().optional(),
      }),
    )
    .min(1, { error: () => i18n.t("payroll:managementPayslips.schema.componentsMin") }),
})

export type CreatePayslipTemplateFormData = z.infer<typeof createPayslipTemplateSchema>

/**
 * Validation schema for configuring an employee's salary and assigned payslip template.
 */
export const salaryConfigFormSchema = z.object({
  templateId: z
    .string()
    .min(1, { error: () => i18n.t("payroll:managementPayslips.schema.templateRequired") }),
  baseSalary: z
    .number()
    .min(0, { error: () => i18n.t("payroll:managementPayslips.schema.baseSalaryMin") }),
  effectiveFrom: z
    .string()
    .min(1, { error: () => i18n.t("payroll:managementPayslips.schema.effectiveFromRequired") }),
  note: z.string().optional(),
})

export type SalaryConfigFormValues = z.infer<typeof salaryConfigFormSchema>
