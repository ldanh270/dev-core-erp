import type { PayrollDictionary } from "../vi/payroll"
import { enPayrollManagementPayslips } from "./payroll/management-payslips"
import { enPayrollSalaryTemplates } from "./payroll/salary-templates"

/** English payroll, payslips, salary configuration, and templates dictionary matching `viPayroll`. */
export const enPayroll: PayrollDictionary = {
  managementPayslips: enPayrollManagementPayslips,
  salaryTemplates: enPayrollSalaryTemplates,
}
