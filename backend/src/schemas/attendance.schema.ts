import {
  APPLICATION_STATUSES,
  APPLICATION_TYPE_VALUES,
  ATTENDANCE_MATRIX_VIEW_VALUES,
  ATTENDANCE_STATUSES,
  HOLIDAY_SCOPE,
  HOLIDAY_SCOPE_VALUES,
  HOLIDAY_TYPES,
  REGIME_TYPES,
} from "@/configs/entities/attendance.config.ts"
import { LEAVE_SESSION_VALUES } from "@/configs/entities/leave.config.ts"
import { ATTENDANCE_ERROR_MESSAGES } from "@/configs/messages/attendance.message.ts"
import { APPLICATION_RULES } from "@/configs/rules/attendance.config.ts"

import { z } from "zod"

// GPS

const gpsScanSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})

// ATTENDANCE RECORD (Check In/Out)

export const checkInSchema = z
  .object({
    location: gpsScanSchema,
  })
  .strict()

export type CheckInSchemaType = z.infer<typeof checkInSchema>

export const checkOutSchema = z
  .object({
    location: gpsScanSchema,
  })
  .strict()

export type CheckOutSchemaType = z.infer<typeof checkOutSchema>

// QUERY & REPORT

export const attendanceRecordQuerySchema = z
  .object({
    startDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: ATTENDANCE_ERROR_MESSAGES.INVALID_DATE_FORMAT,
      })
      .optional(),
    endDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: ATTENDANCE_ERROR_MESSAGES.INVALID_DATE_FORMAT,
      })
      .optional(),
    employeeId: z.string().cuid("Invalid employee ID").optional(),
    status: z.enum(ATTENDANCE_STATUSES).optional(),
    personalOnly: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  })
  .strict()

export type AttendanceRecordQuerySchemaType = z.infer<typeof attendanceRecordQuerySchema>

/** Validates the bounded period selector used by the admin workforce matrix. */
export const attendanceMatrixQuerySchema = z
  .object({
    view: z.enum(ATTENDANCE_MATRIX_VIEW_VALUES),
    anchor: z.iso.date(),
    search: z.string().trim().max(100).optional(),
  })
  .strict()

export type AttendanceMatrixQuerySchemaType = z.infer<typeof attendanceMatrixQuerySchema>

// SHARED DATE FIELD

const dateString = z
  .string()
  .refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" })

const baseApplicationFields = {
  startDate: dateString,
  endDate: dateString.optional(),
  reason: z.string().max(500).optional(),
  note: z.string().max(1000).optional(),
  assignedToId: z.string().cuid("Invalid assignedTo employee ID").optional(),
}

// TYPE-SPECIFIC APPLICATION SCHEMAS

/** Leave request schema: unified PAID/UNPAID pool with session or custom minute-window scope. */
const leaveApplicationSchema = z
  .object({
    type: z.literal("LEAVE"),
    ...baseApplicationFields,
    endDate: dateString, // required for leave
    detail: z.object({
      regimeType: z.enum(REGIME_TYPES),
      session: z.enum(LEAVE_SESSION_VALUES).optional().default("FULL_DAY"),
      startMinute: z.number().int().min(0).max(1440).nullable().optional(),
      endMinute: z.number().int().min(0).max(1440).nullable().optional(),
      documentUrl: z.string().url("Invalid URL format").optional(),
    }),
  })
  .strict()
  .superRefine((val, ctx) => {
    const startKey = new Date(val.startDate).toISOString().slice(0, 10)
    const endKey = new Date(val.endDate).toISOString().slice(0, 10)
    if (startKey !== endKey && val.detail.session !== "FULL_DAY") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["detail", "session"],
        message: "Nghỉ theo buổi hoặc theo khung giờ chỉ áp dụng cho đơn nghỉ trong 1 ngày",
      })
    }
    if (val.detail.session === "CUSTOM") {
      if (
        val.detail.startMinute == null ||
        val.detail.endMinute == null ||
        val.detail.endMinute <= val.detail.startMinute
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["detail", "endMinute"],
          message: "Khung giờ nghỉ tùy chỉnh phải có giờ kết thúc lớn hơn giờ bắt đầu",
        })
      }
    }
  })

/** Overtime request schema requiring a bound `employeeShiftId`. */
const overtimeApplicationSchema = z
  .object({
    type: z.literal("OVERTIME"),
    ...baseApplicationFields,
    detail: z.object({
      employeeShiftId: z.string().cuid("Invalid shift ID"),
    }),
  })
  .strict()

/** Work-from-home request schema with optional remote location note. */
const workFromHomeApplicationSchema = z
  .object({
    type: z.literal("WORK_FROM_HOME"),
    ...baseApplicationFields,
    detail: z.object({
      employeeShiftId: z.string().cuid("Invalid shift ID"),
      location: z.string().max(255).optional(),
    }),
  })
  .strict()

/** Shift swap request schema requiring the caller's shift and optional swap partner/shift. */
const shiftSwapApplicationSchema = z
  .object({
    type: z.literal("SHIFT_SWAP"),
    ...baseApplicationFields,
    detail: z.object({
      employeeShiftId: z.string().cuid("Invalid shift ID"),
      workingShiftId: z.string().cuid("Invalid working shift ID").optional(),
      swapWithEmployeeId: z.string().cuid("Invalid employee ID").optional(),
      swapWithShiftId: z.string().cuid("Invalid shift ID").optional(),
    }),
  })
  .strict()

/** Late arrival / early departure request schema requiring shift reference and minute duration. */
const lateEarlyApplicationSchema = z
  .object({
    type: z.literal("LATE_EARLY"),
    ...baseApplicationFields,
    detail: z.object({
      employeeShiftId: z.string().cuid("Invalid shift ID"),
      durationMinutes: z.number().int().min(1).max(APPLICATION_RULES.MAX_DURATION_MINUTES),
      isLate: z.boolean(),
    }),
  })
  .strict()

/** Missed-punch correction schema requiring shift reference and at least one timestamp. */
const forgotCardApplicationSchema = z
  .object({
    type: z.literal("FORGOT_CARD"),
    ...baseApplicationFields,
    detail: z
      .object({
        employeeShiftId: z.string().cuid("Invalid shift ID"),
        checkInAt: z
          .string()
          .refine((val) => !isNaN(Date.parse(val)), { message: "Invalid check-in time format" })
          .nullable()
          .optional(),
        checkOutAt: z
          .string()
          .refine((val) => !isNaN(Date.parse(val)), { message: "Invalid check-out time format" })
          .nullable()
          .optional(),
        documentUrl: z.string().url("Invalid URL format").nullable().optional(),
      })
      .superRefine((detail, ctx) => {
        if (!detail.checkInAt && !detail.checkOutAt) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["checkInAt"],
            message: "Cần cung cấp ít nhất thời gian check-in hoặc check-out",
          })
          return
        }
        if (detail.checkInAt && detail.checkOutAt) {
          if (new Date(detail.checkOutAt).getTime() <= new Date(detail.checkInAt).getTime()) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["checkOutAt"],
              message: "Thời gian check-out phải sau thời gian check-in",
            })
          }
        }
      }),
  })
  .strict()

// DISCRIMINATED UNION

/** Special work-regime request schema requiring category ID and date range. */
const regimeApplicationSchema = z
  .object({
    type: z.literal("REGIME"),
    ...baseApplicationFields,
    endDate: dateString, // required for regime
    detail: z.object({
      regimeCategoryId: z.string().cuid("Invalid regime category ID"),
      lateMinutes: z
        .number()
        .int()
        .min(0)
        .max(APPLICATION_RULES.MAX_DURATION_MINUTES)
        .optional()
        .default(0),
      earlyMinutes: z
        .number()
        .int()
        .min(0)
        .max(APPLICATION_RULES.MAX_DURATION_MINUTES)
        .optional()
        .default(0),
      documentUrl: z.string().url("Invalid URL format").nullable().optional(),
    }),
  })
  .strict()

/** Resignation notice schema requiring no extra type-specific detail fields. */
const resignationApplicationSchema = z
  .object({
    type: z.literal("RESIGNATION"),
    ...baseApplicationFields,
    detail: z.record(z.string(), z.unknown()).optional().default({}),
  })
  .strict()

/** Internal recruitment request schema specifying target position and headcount. */
const recruitmentApplicationSchema = z
  .object({
    type: z.literal("RECRUITMENT"),
    ...baseApplicationFields,
    detail: z.object({
      positionId: z.string().cuid("Invalid position ID").optional(),
      positionName: z.string().min(1, "Position name is required"),
      quantity: z.number().int().min(1),
      requirements: z.string().optional(),
    }),
  })
  .strict()

export const submitApplicationSchema = z.discriminatedUnion("type", [
  leaveApplicationSchema,
  overtimeApplicationSchema,
  workFromHomeApplicationSchema,
  shiftSwapApplicationSchema,
  lateEarlyApplicationSchema,
  regimeApplicationSchema,
  resignationApplicationSchema,
  forgotCardApplicationSchema,
  recruitmentApplicationSchema,
])

export type SubmitApplicationSchemaType = z.infer<typeof submitApplicationSchema>

export const submitBulkApplicationsSchema = z.object({
  forms: z
    .array(submitApplicationSchema)
    .min(1, "At least one application form is required")
    .max(
      APPLICATION_RULES.MAX_BULK_SUBMISSIONS,
      `Maximum ${APPLICATION_RULES.MAX_BULK_SUBMISSIONS} applications per bulk submission`,
    ),
})

export type SubmitBulkApplicationsSchemaType = z.infer<typeof submitBulkApplicationsSchema>

// APPROVE

/**
 * Used by PATCH /:id/approve — only accepts status=approved.
 * Reject is handled by its own endpoint and schema.
 */
export const approveApplicationSchema = z
  .object({
    status: z.literal("APPROVED"),
  })
  .strict()

export type ApproveApplicationSchemaType = z.infer<typeof approveApplicationSchema>

// REJECT

/**
 * Used by PATCH /:id/reject — rejectReason is mandatory (min 5 chars).
 */
export const rejectApplicationSchema = z
  .object({
    status: z.literal("REJECTED").optional(),
    rejectReason: z.string().trim().min(5, "Lý do từ chối phải có ít nhất 5 ký tự").max(500),
  })
  .strict()

export type RejectApplicationSchemaType = z.infer<typeof rejectApplicationSchema>

export const swapRejectApplicationSchema = z
  .object({
    status: z.literal("REJECTED").optional(),
    rejectReason: z.string().trim().max(500).optional(),
  })
  .strict()

export type SwapRejectApplicationSchemaType = z.infer<typeof swapRejectApplicationSchema>

// CANCEL

export const cancelApplicationSchema = z
  .object({
    reason: z.string().max(500).optional(),
  })
  .strict()

export type CancelApplicationSchemaType = z.infer<typeof cancelApplicationSchema>

export const requestLeaveRevokeSchema = z
  .object({
    reason: z.string().trim().min(5, "Lý do thu hồi phải có ít nhất 5 ký tự").max(500),
  })
  .strict()

export const rejectLeaveRevokeSchema = z
  .object({
    rejectReason: z
      .string()
      .trim()
      .min(5, "Lý do từ chối thu hồi phải có ít nhất 5 ký tự")
      .max(500),
  })
  .strict()

// LIST / QUERY

export const listApplicationsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    type: z.enum(APPLICATION_TYPE_VALUES).optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    employeeId: z.string().cuid("Invalid employee ID").optional(),
    keyword: z.string().optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
  })
  .strict()

export type ListApplicationsQuerySchemaType = z.infer<typeof listApplicationsQuerySchema>

// HOLIDAY

export const createHolidaySchema = z
  .object({
    name: z.string().min(2).max(100),
    /** Single-day create (legacy). Prefer startDate/endDate for ranges. */
    date: dateString.optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    type: z.enum(HOLIDAY_TYPES),
    scope: z.enum(HOLIDAY_SCOPE_VALUES).default(HOLIDAY_SCOPE.ALL),
    positionId: z.string().cuid("Invalid position ID").optional(),
    employeeIds: z.array(z.string().cuid("Invalid employee ID")).min(1).max(200).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const start = data.startDate ?? data.date
    const end = data.endDate ?? data.startDate ?? data.date
    if (!start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "startDate or date is required",
        path: ["startDate"],
      })
    }
    if (start && end && new Date(end) < new Date(start)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "endDate must be >= startDate",
        path: ["endDate"],
      })
    }
    if (data.scope === HOLIDAY_SCOPE.POSITION && !data.positionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "positionId is required when scope is position",
        path: ["positionId"],
      })
    }
    if (data.scope === HOLIDAY_SCOPE.EMPLOYEES && !data.employeeIds?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "employeeIds is required when scope is employees",
        path: ["employeeIds"],
      })
    }
  })

export type CreateHolidaySchemaType = z.infer<typeof createHolidaySchema>

export const updateHolidaySchema = z
  .object({
    name: z.string().min(2).max(100).optional(),
    date: dateString.optional(),
    type: z.enum(HOLIDAY_TYPES).optional(),
  })
  .strict()

export const listHolidayQuerySchema = z
  .object({
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    year: z.coerce.number().int().min(1900).max(3000).optional(),
  })
  .strict()
