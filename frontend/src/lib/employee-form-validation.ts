import { i18n } from "@/i18n"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"

const VIETNAMESE_PHONE_PATTERN = /^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validates biographical fields in the employee onboarding/edit form and returns a localized error message or `undefined`.
 */
export function getBioFieldError(
  field: "fullName" | "phone" | "email",
  value: string,
): string | undefined {
  const trimmedValue = value.trim()

  if (field === "fullName") {
    if (!trimmedValue) return i18n.t("employees:directoryWizard.validation.fullNameRequired")
    if (trimmedValue.length < 2) return i18n.t("employees:directoryWizard.validation.fullNameMin")
  }

  if (field === "phone") {
    if (!trimmedValue) return i18n.t("employees:directoryWizard.validation.phoneRequired")
    if (!VIETNAMESE_PHONE_PATTERN.test(trimmedValue)) {
      return i18n.t("employees:directoryWizard.validation.vietnamPhoneInvalid")
    }
  }

  if (field === "email" && trimmedValue && !EMAIL_PATTERN.test(trimmedValue)) {
    return i18n.t("employees:directoryWizard.validation.emailAddressInvalid")
  }

  return undefined
}

/** Validates employment job-step fields (department, position, start date, schedule) and returns localized error text. */
export function getJobFieldError(
  field: "employeeCode" | "workLocation" | "department" | "positionId" | "startDate",
  value: string,
): string | undefined {
  if (value.trim()) return undefined

  switch (field) {
    case "employeeCode":
      return i18n.t("employees:directoryWizard.validation.employeeCodeRequired")
    case "workLocation":
      return i18n.t("employees:directoryWizard.validation.workLocationRequired")
    case "department":
      return i18n.t("employees:directoryWizard.validation.departmentRequired")
    case "positionId":
      return i18n.t("employees:directoryWizard.validation.positionRequired")
    case "startDate":
      return i18n.t("employees:directoryWizard.validation.startDateRequired")
  }
}

/** Returns `true` when all mandatory employee onboarding wizard fields are populated and valid. */
export function hasRequiredEmployeeFields(data: IEmployeeWizardFormData): boolean {
  return (
    !getBioFieldError("fullName", data.fullName) &&
    !getBioFieldError("phone", data.phone) &&
    !getBioFieldError("email", data.email) &&
    !getJobFieldError("employeeCode", data.employeeCode) &&
    !getJobFieldError("workLocation", data.workLocation) &&
    !getJobFieldError("department", data.department) &&
    !getJobFieldError("positionId", data.positionId) &&
    !getJobFieldError("startDate", data.startDate)
  )
}
