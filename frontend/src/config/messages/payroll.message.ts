import { i18n } from "@/i18n"

/**
 * Centralized user-facing payroll messages backed by reactive i18next getters.
 */
export const PAYROLL_MESSAGES = {
  SUCCESS: {
    get UPDATE_SALARY_CONFIG(): string {
      return i18n.t("payroll:managementPayslips.messages.success.updateSalaryConfig")
    },
    get CREATE_PAYSLIP_TEMPLATE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.createPayslipTemplate")
    },
    get UPDATE_PAYSLIP_TEMPLATE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.updatePayslipTemplate")
    },
    get DELETE_PAYSLIP_TEMPLATE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.deletePayslipTemplate")
    },
    get UPDATE_PAYROLL_CYCLE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.updatePayrollCycle")
    },
    get GENERATE_PAYROLL(): string {
      return i18n.t("payroll:managementPayslips.messages.success.generatePayroll")
    },
    get APPROVE_PAYROLL(): string {
      return i18n.t("payroll:managementPayslips.messages.success.approvePayroll")
    },
    get REJECT_PAYROLL(): string {
      return i18n.t("payroll:managementPayslips.messages.success.rejectPayroll")
    },
    get CREATE_SALARY_COMPONENT(): string {
      return i18n.t("payroll:managementPayslips.messages.success.createSalaryComponent")
    },
    get UPDATE_SALARY_COMPONENT(): string {
      return i18n.t("payroll:managementPayslips.messages.success.updateSalaryComponent")
    },
    get DELETE_SALARY_COMPONENT(): string {
      return i18n.t("payroll:managementPayslips.messages.success.deleteSalaryComponent")
    },
    get CREATE_SALARY_VARIABLE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.createSalaryVariable")
    },
    get UPDATE_SALARY_VARIABLE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.updateSalaryVariable")
    },
    get DELETE_SALARY_VARIABLE(): string {
      return i18n.t("payroll:managementPayslips.messages.success.deleteSalaryVariable")
    },
  },
  ERRORS: {
    get UPDATE_SALARY_CONFIG(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.updateSalaryConfig")
    },
    get SAVE_PAYSLIP_TEMPLATE(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.savePayslipTemplate")
    },
    get DELETE_PAYSLIP_TEMPLATE(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.deletePayslipTemplate")
    },
    get UPDATE_PAYROLL_CYCLE(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.updatePayrollCycle")
    },
    get GENERATE_PAYROLL(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.generatePayroll")
    },
    get APPROVE_PAYROLL(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.approvePayroll")
    },
    get REJECT_PAYROLL(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.rejectPayroll")
    },
    get SAVE_SALARY_COMPONENT(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.saveSalaryComponent")
    },
    get DELETE_SALARY_COMPONENT(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.deleteSalaryComponent")
    },
    get CREATE_SALARY_VARIABLE(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.createSalaryVariable")
    },
    get UPDATE_SALARY_VARIABLE(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.updateSalaryVariable")
    },
    get DELETE_SALARY_VARIABLE(): string {
      return i18n.t("payroll:managementPayslips.messages.errors.deleteSalaryVariable")
    },
  },
  VALIDATION: {
    get COMPONENT_NAME_MIN(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.componentNameMin")
    },
    get COMPONENT_FORMULA_REQUIRED(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.componentFormulaRequired")
    },
    get TRIGGER_DAY_RANGE(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.triggerDayRange")
    },
    get VARIABLE_CODE_REQUIRED(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.variableCodeRequired")
    },
    get VARIABLE_CODE_FORMAT(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.variableCodeFormat")
    },
    get VARIABLE_NAME_REQUIRED(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.variableNameRequired")
    },
    get VARIABLE_VALUE_MIN(): string {
      return i18n.t("payroll:managementPayslips.messages.validation.variableValueMin")
    },
  },
}

/**
 * Localized descriptions for built-in salary formula variables backed by reactive i18next getters.
 */
export const SALARY_VARIABLE_DESCRIPTIONS = {
  get BASE_SALARY(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.baseSalary")
  },
  get STANDARD_DAYS(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.standardDays")
  },
  get WORKING_DAYS(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.workingDays")
  },
  get OVERTIME_MINUTES(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.overtimeMinutes")
  },
  get HOLIDAY_DAYS(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.holidayDays")
  },
  get ABSENT_DAYS(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.absentDays")
  },
  // Part-time payroll formula variables (Spent Time × hourly rate × multipliers).
  get PT_SPENT_TIME_HOURS(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.ptSpentTimeHours")
  },
  get PT_HOURLY_RATE(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.ptHourlyRate")
  },
  get PT_OVERTIME_MULTIPLIER(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.ptOvertimeMultiplier")
  },
  get PT_WORKING_DAY_MULTIPLIER(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.ptWorkingDayMultiplier")
  },
  get PT_DEFAULT_HOURLY_RATE(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.ptDefaultHourlyRate")
  },
  get DELETE_TITLE(): string {
    return i18n.t("payroll:managementPayslips.messages.variableDescriptions.deleteTitle")
  },
}
