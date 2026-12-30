import {
  EMPLOYEE_STATUSES,
  EMPLOYEE_TYPES,
  WORK_SCHEDULE_TYPES,
} from "@/config/entities/employee.config"
import { i18n } from "@/i18n"

import { z } from "zod"

/** Zod schema for employee edit drawer — all fields optional except validation rules. */
export const employeeEditFormSchema = z.object({
  fullName: z
    .string()
    .min(2, { error: () => i18n.t("employees:directoryWizard.validation.fullNameMin") })
    .max(100, { error: () => i18n.t("employees:directoryWizard.validation.fullNameMax") })
    .trim()
    .optional(),

  email: z
    .string()
    .email({ error: () => i18n.t("employees:directoryWizard.validation.emailInvalid") })
    .trim()
    .optional(),

  username: z
    .string()
    .min(3, { error: () => i18n.t("employees:directoryWizard.validation.usernameMin") })
    .max(50, { error: () => i18n.t("employees:directoryWizard.validation.usernameMax") })
    .trim()
    .optional(),

  password: z
    .string()
    .min(8, { error: () => i18n.t("employees:directoryWizard.validation.passwordMin") })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
      error: () => i18n.t("employees:directoryWizard.validation.passwordComplexity"),
    })
    .or(z.literal(""))
    .optional(),
  phone: z
    .string()
    .refine((val) => !val || val === "" || /^[0-9+\-\s()]{7,20}$/.test(val), {
      error: () => i18n.t("employees:directoryWizard.validation.phoneInvalid"),
    })
    .optional(),

  position: z
    .string()
    .max(100, { error: () => i18n.t("employees:directoryWizard.validation.positionMax") })
    .optional(),
  positionId: z.string().optional(),
  managerId: z.string().optional(),

  employeeType: z.enum(EMPLOYEE_TYPES).optional(),
  workScheduleType: z.enum(WORK_SCHEDULE_TYPES).optional(),
  status: z.enum(EMPLOYEE_STATUSES).optional(),

  dateOfBirth: z
    .string()
    .refine((val) => !val || val === "" || !isNaN(Date.parse(val)), {
      error: () => i18n.t("employees:directoryWizard.validation.dateOfBirthInvalid"),
    })
    .optional(),

  nationalId: z
    .string()
    .refine((val) => !val || val === "" || (val.length >= 9 && val.length <= 20), {
      error: () => i18n.t("employees:directoryWizard.validation.nationalIdLength"),
    })
    .optional(),

  address: z
    .string()
    .max(500, { error: () => i18n.t("employees:directoryWizard.validation.addressMax") })
    .optional(),

  startDate: z
    .string()
    .refine((val) => !val || val === "" || !isNaN(Date.parse(val)), {
      error: () => i18n.t("employees:directoryWizard.validation.startDateInvalid"),
    })
    .optional(),

  endDate: z
    .string()
    .refine((val) => !val || val === "" || !isNaN(Date.parse(val)), {
      error: () => i18n.t("employees:directoryWizard.validation.endDateInvalid"),
    })
    .optional(),
})

export type EmployeeEditFormValues = z.infer<typeof employeeEditFormSchema>
