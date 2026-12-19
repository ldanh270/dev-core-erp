import type { DeepStringRecord } from "./common"
import { viPayrollManagementPayslips } from "./payroll/management-payslips"
import { viPayrollSalaryTemplates } from "./payroll/salary-templates"

/** Vietnamese payroll, payslips, salary configuration, and templates dictionary. */
export const viPayroll = {
  managementPayslips: viPayrollManagementPayslips,
  salaryTemplates: viPayrollSalaryTemplates,
} as const

export type PayrollDictionary = DeepStringRecord<typeof viPayroll>
