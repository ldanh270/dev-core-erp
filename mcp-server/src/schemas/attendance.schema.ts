import { z } from "zod"

import { ATTENDANCE_STATUSES } from "../constants/entities/attendance.config.js"

// Attendance

/** Location payload shared by check-in, check-out, and scan */
export const LocationSchema = z
  .object({
    lat: z.number().min(-90).max(90).describe("Latitude (-90 to 90)"),
    lng: z.number().min(-180).max(180).describe("Longitude (-180 to 180)"),
  })
  .strict()

/** Zod enum matching all backend attendance status values. */
export const AttendanceStatusEnum = z.enum(ATTENDANCE_STATUSES)

/** Params for GET /api/attendance */
export const GetAttendanceSchema = z
  .object({
    startDate: z
      .string()
      .datetime({ message: "startDate must be an ISO 8601 datetime" })
      .optional(),
    endDate: z.string().datetime({ message: "endDate must be an ISO 8601 datetime" }).optional(),
    employeeId: z.string().optional(),
    status: AttendanceStatusEnum.optional(),
  })
  .strict()

// Shifts

/** Minutes from midnight (0 = 00:00, 480 = 08:00, 1020 = 17:00) */
const minutesFromMidnight = z
  .number()
  .int()
  .min(0)
  .max(1439)
  .describe("Minutes from midnight (e.g. 480 = 08:00, 1020 = 17:00)")

/** Validation schema for creating a shift using minutes-from-midnight bounds. */
export const CreateShiftSchema = z
  .object({
    name: z.string().min(1).describe("Name of the shift"),
    startTime: minutesFromMidnight.describe("Shift start time in minutes from midnight"),
    endTime: minutesFromMidnight.describe("Shift end time in minutes from midnight"),
  })
  .strict()

/** Validation schema for partially updating a shift's name or minute boundaries. */
export const UpdateShiftSchema = z
  .object({
    name: z.string().min(1).optional(),
    startTime: minutesFromMidnight.optional(),
    endTime: minutesFromMidnight.optional(),
  })
  .strict()

// Schedules

/** Validation schema for assigning a recurring shift effective from an ISO date. */
export const AssignScheduleSchema = z
  .object({
    employeeId: z.string().describe("ID of the employee"),
    workingShiftId: z.string().describe("ID of the working shift to assign"),
    effectiveDate: z
      .string()
      .datetime()
      .describe("Date from which this schedule takes effect (ISO 8601)"),
  })
  .strict()

/** Validation schema for overriding a single employee's shift on a given ISO date. */
export const OverrideScheduleSchema = z
  .object({
    employeeId: z.string().describe("ID of the employee"),
    workingShiftId: z.string().describe("ID of the working shift for this specific date"),
    date: z.string().datetime().describe("The specific date to override (ISO 8601)"),
  })
  .strict()

// Shift Change Requests

/** Validation schema for submitting a shift-change or peer-swap request. */
export const SubmitShiftChangeSchema = z
  .object({
    employeeShiftId: z.string().describe("ID of the employee's own shift to swap away"),
    workingShiftId: z.string().optional().describe("Target shift type to swap to (optional)"),
    swapWithEmployeeId: z
      .string()
      .optional()
      .describe("ID of the employee to swap with (optional)"),
    swapWithShiftId: z
      .string()
      .optional()
      .describe("ID of that employee's specific shift (optional)"),
  })
  .strict()

/** Validation schema enforcing a 5-500 character reason when rejecting a shift change. */
export const RejectShiftChangeSchema = z
  .object({
    rejectReason: z.string().min(5).max(500).describe("Reason for rejection (5–500 characters)"),
  })
  .strict()

/** Inferred GPS coordinate payload for attendance scans. */
export type LocationInput = z.infer<typeof LocationSchema>

/** Inferred filter criteria for querying attendance history. */
export type GetAttendanceInput = z.infer<typeof GetAttendanceSchema>

/** Inferred payload for creating a shift via `AttendanceService.createShift`. */
export type CreateShiftInput = z.infer<typeof CreateShiftSchema>

/** Inferred partial payload for updating a shift via `AttendanceService.updateShift`. */
export type UpdateShiftInput = z.infer<typeof UpdateShiftSchema>

/** Inferred payload for assigning an employee shift schedule. */
export type AssignScheduleInput = z.infer<typeof AssignScheduleSchema>

/** Inferred payload for overriding an employee's scheduled shift on one date. */
export type OverrideScheduleInput = z.infer<typeof OverrideScheduleSchema>

/** Inferred payload for submitting a shift-change request. */
export type SubmitShiftChangeInput = z.infer<typeof SubmitShiftChangeSchema>

/** Inferred payload for rejecting a shift-change request. */
export type RejectShiftChangeInput = z.infer<typeof RejectShiftChangeSchema>
