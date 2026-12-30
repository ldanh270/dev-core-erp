import { z } from "zod"

import {
  APPLICATION_STATUSES,
  APPLICATION_TYPE_VALUES,
  LEAVE_TYPE_VALUES,
  REGIME_TYPES,
} from "../constants/entities/attendance.config.js"

// Enums
const ApplicationTypeEnum = z.enum(APPLICATION_TYPE_VALUES)
const ApplicationStatusEnum = z.enum(APPLICATION_STATUSES)

// Detail schemas per type

/** Validation schema for leave application detail fields. */
export const LeaveDetailSchema = z
  .object({
    leaveType: z.enum(LEAVE_TYPE_VALUES),
    regimeType: z.enum(REGIME_TYPES),
  })
  .strict()

/** Validation schema for overtime application detail fields. */
export const OvertimeDetailSchema = z
  .object({
    employeeShiftId: z.string(),
  })
  .strict()

/** Validation schema for work-from-home application detail fields. */
export const WFHDetailSchema = z
  .object({
    employeeShiftId: z.string().cuid("Invalid shift ID"),
    location: z.string().max(255).optional(),
  })
  .strict()

/** Validation schema for shift-swap application detail fields. */
export const ShiftSwapDetailSchema = z
  .object({
    employeeShiftId: z.string(),
    workingShiftId: z.string().optional(),
    swapWithEmployeeId: z.string().optional(),
    swapWithShiftId: z.string().optional(),
  })
  .strict()

/** Validation schema for late-arrival or early-departure detail fields. */
export const LateEarlyDetailSchema = z
  .object({
    employeeShiftId: z.string(),
    durationMinutes: z.number().int().min(1).max(480),
    isLate: z.boolean(),
  })
  .strict()

/** Validation schema for forgot-card punch recovery requiring at least one timestamp. */
export const ForgotCardDetailSchema = z
  .object({
    employeeShiftId: z.string().cuid("Invalid shift ID"),
    checkInAt: z
      .string()
      .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid check-in time")
      .nullable()
      .optional(),
    checkOutAt: z
      .string()
      .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid check-out time")
      .nullable()
      .optional(),
    documentUrl: z.string().url().nullable().optional(),
  })
  .refine(({ checkInAt, checkOutAt }) => Boolean(checkInAt || checkOutAt), {
    message: "At least one of checkInAt or checkOutAt is required",
  })

/** Validation schema for regime benefit applications with late/early allowances. */
export const RegimeDetailSchema = z.object({
  regimeCategoryId: z.string().cuid("Invalid regime category ID"),
  lateMinutes: z.number().int().min(0).max(480).default(0),
  earlyMinutes: z.number().int().min(0).max(480).default(0),
  documentUrl: z.string().url().nullable().optional(),
})

/** Validation schema for internal recruitment headcount proposals. */
export const RecruitmentDetailSchema = z.object({
  positionId: z.string().cuid("Invalid position ID").optional(),
  positionName: z.string().min(1),
  quantity: z.number().int().min(1),
  requirements: z.string().optional(),
})

/** Validation schema for resignation applications (no extra detail fields). */
export const ResignationDetailSchema = z.object({}).strict()

/** Optional metadata fields shared across every HR application form type. */
export const ApplicationBaseOptionalSchema = z
  .object({
    reason: z.string().min(5).max(500).optional(),
    note: z.string().max(1000).optional(),
    assignedToId: z.string().optional(),
  })
  .strict()

const applicationDates = {
  startDate: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date format"),
  endDate: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date format")
    .optional(),
}

/** Discriminated union schema validating all 9 backend HR application submission forms. */
export const ApplicationFormSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("LEAVE"),
      ...applicationDates,
      endDate: applicationDates.endDate.unwrap(),
      ...ApplicationBaseOptionalSchema.shape,
      detail: LeaveDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("OVERTIME"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: OvertimeDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("WORK_FROM_HOME"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: WFHDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("SHIFT_SWAP"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: ShiftSwapDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("LATE_EARLY"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: LateEarlyDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("FORGOT_CARD"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: ForgotCardDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("REGIME"),
      ...applicationDates,
      endDate: applicationDates.endDate.unwrap(),
      ...ApplicationBaseOptionalSchema.shape,
      detail: RegimeDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("RESIGNATION"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: ResignationDetailSchema,
    })
    .strict(),
  z
    .object({
      type: z.literal("RECRUITMENT"),
      ...applicationDates,
      ...ApplicationBaseOptionalSchema.shape,
      detail: RecruitmentDetailSchema,
    })
    .strict(),
])

/** Query filter schema for paginated HR application listings. */
export const ListApplicationsSchema = z
  .object({
    page: z.number().int().positive().optional(),
    pageSize: z.number().int().positive().optional(),
    type: ApplicationTypeEnum.optional(),
    status: ApplicationStatusEnum.optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    employeeId: z.string().optional(),
  })
  .strict()

/** Payload schema confirming approval of a pending HR application. */
export const ApproveApplicationSchema = z
  .object({
    status: z.literal("APPROVED"),
  })
  .strict()

/** Payload schema enforcing a 5-500 character reason when rejecting an HR application. */
export const RejectApplicationSchema = z
  .object({
    rejectReason: z.string().min(5).max(500),
  })
  .strict()

/** Combined HR application creation payload accepted by `ApplicationService.createApplication`. */
export type CreateApplicationPayload = {
  type: z.infer<typeof ApplicationTypeEnum>
  startDate: string
  endDate?: string
  reason?: string
  note?: string
  assignedToId?: string
  detail?:
    | z.infer<typeof LeaveDetailSchema>
    | z.infer<typeof OvertimeDetailSchema>
    | z.infer<typeof WFHDetailSchema>
    | z.infer<typeof ShiftSwapDetailSchema>
    | z.infer<typeof LateEarlyDetailSchema>
    | z.infer<typeof ForgotCardDetailSchema>
    | z.infer<typeof RegimeDetailSchema>
    | z.infer<typeof RecruitmentDetailSchema>
    | z.infer<typeof ResignationDetailSchema>
}

/** Inferred filter parameters for listing HR applications. */
export type ListApplicationsInput = z.infer<typeof ListApplicationsSchema>

/** Inferred rejection payload for `ApplicationService.rejectApplication`. */
export type RejectApplicationInput = z.infer<typeof RejectApplicationSchema>
