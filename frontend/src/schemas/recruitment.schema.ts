import { EMPLOYEE_TYPES } from "@/config/entities/employee.config"
import { REQUISITION_PRIORITIES, REQUISITION_PRIORITY } from "@/config/entities/recruitment.config"
import { i18n } from "@/i18n"
import type { IRecruitmentFormField } from "@/types/recruitment.types"

import { z } from "zod"

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined)

const optionalPositiveNumber = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce.number().positive().optional(),
)

/** Zod schema validating job requisition creation and editing form fields. */
export const requisitionFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { error: () => i18n.t("recruitment:coreDashboard.schema.titleRequired") })
      .max(255),
    department: optionalText,
    positionLevel: optionalText,
    employmentType: z.enum(EMPLOYEE_TYPES),
    headcount: z.coerce
      .number()
      .int()
      .positive({ error: () => i18n.t("recruitment:coreDashboard.schema.headcountPositive") }),
    priority: z.enum(REQUISITION_PRIORITIES),
    salaryMin: optionalPositiveNumber,
    salaryMax: optionalPositiveNumber,
    reason: optionalText,
    targetHireDate: optionalText,
    targetCloseDate: optionalText,
    approverId: z
      .string()
      .min(1, { error: () => i18n.t("recruitment:coreDashboard.schema.approverRequired") }),
  })
  .refine(({ salaryMin, salaryMax }) => !salaryMin || !salaryMax || salaryMin <= salaryMax, {
    error: () => i18n.t("recruitment:coreDashboard.schema.salaryRangeInvalid"),
    path: ["salaryMax"],
  })

export type RequisitionFormValues = z.input<typeof requisitionFormSchema>

export const defaultRequisitionValues: RequisitionFormValues = {
  title: "",
  department: "",
  positionLevel: "",
  employmentType: EMPLOYEE_TYPES[0],
  headcount: 1,
  priority: REQUISITION_PRIORITY.MEDIUM,
  salaryMin: undefined,
  salaryMax: undefined,
  reason: "",
  targetHireDate: "",
  targetCloseDate: "",
  approverId: "",
}

export const defaultCandidateSchema: IRecruitmentFormField[] = [
  {
    key: "full_name",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.schema.defaultFields.fullName")
    },
    type: "SHORT_TEXT",
    required: true,
  },
  {
    key: "email",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.schema.defaultFields.email")
    },
    type: "SHORT_TEXT",
    required: true,
  },
  {
    key: "phone",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.schema.defaultFields.phone")
    },
    type: "SHORT_TEXT",
    required: false,
  },
  {
    key: "cv_url",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.schema.defaultFields.cvUrl")
    },
    type: "SHORT_TEXT",
    required: false,
  },
]

export const isEmployeeType = (value: string): value is RequisitionFormValues["employmentType"] =>
  (EMPLOYEE_TYPES as readonly string[]).includes(value)

export const isRequisitionPriority = (value: string): value is RequisitionFormValues["priority"] =>
  (REQUISITION_PRIORITIES as readonly string[]).includes(value)
