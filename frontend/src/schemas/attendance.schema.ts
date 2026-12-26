import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { ATTENDANCE_GPS_RULES, WORKING_SHIFT_FORM_RULES } from "@/config/rules/attendance.config"
import type { IGpsConfig } from "@/types/attendance.types"

import { isAxiosError } from "axios"
import { z } from "zod"

const { MIN_GEOFENCE_RADIUS_METERS } = ATTENDANCE_GPS_RULES
const { MAX_WORK_DAY_VALUE, TIME_INPUT_PATTERN } = WORKING_SHIFT_FORM_RULES
const { SHIFT_FORM } = ATTENDANCE_MESSAGES

function isValidWorkDayValueInput(raw: string): boolean {
  if (!raw || raw.includes("e") || raw.includes("E")) return false
  const parts = raw.split(".")
  if (parts.length > 2) return false
  const [whole, fraction] = parts
  if (!whole || (fraction !== undefined && (fraction.length === 0 || fraction.length > 2))) {
    return false
  }
  const num = Number(raw)
  return Number.isFinite(num) && num > 0 && num <= MAX_WORK_DAY_VALUE
}

export const shiftFormSchema = z
  .object({
    name: z.string().min(2, SHIFT_FORM.NAME_MIN_LENGTH),
    startTime: z.string().regex(TIME_INPUT_PATTERN, SHIFT_FORM.TIME_FORMAT),
    endTime: z.string().regex(TIME_INPUT_PATTERN, SHIFT_FORM.TIME_FORMAT),
    breakStartTime: z.string(),
    breakEndTime: z.string(),
    workDayValue: z
      .string()
      .trim()
      .refine(isValidWorkDayValueInput, { message: SHIFT_FORM.WORK_DAY_VALUE_RANGE }),
    gpsLat: z.number({ message: SHIFT_FORM.LATITUDE_NUMBER }).optional(),
    gpsLng: z.number({ message: SHIFT_FORM.LONGITUDE_NUMBER }).optional(),
    gpsRadiusMeters: z
      .number({ message: SHIFT_FORM.RADIUS_NUMBER })
      .min(MIN_GEOFENCE_RADIUS_METERS, `Minimum radius is ${MIN_GEOFENCE_RADIUS_METERS}m`)
      .optional(),
    requireGps: z.boolean(),
    timezone: z.string().trim(),
    isActive: z.boolean(),
  })
  .superRefine((values, context) => {
    if (
      values.requireGps &&
      (values.gpsLat == null || values.gpsLng == null || values.gpsRadiusMeters == null)
    ) {
      context.addIssue({
        code: "custom",
        path: ["gpsLat"],
        message: "Vui lòng cấu hình tọa độ và bán kính GPS khi bật yêu cầu GPS",
      })
    }
    const hasStart = values.breakStartTime !== ""
    const hasEnd = values.breakEndTime !== ""
    if (hasStart !== hasEnd) {
      context.addIssue({
        code: "custom",
        path: [hasStart ? "breakEndTime" : "breakStartTime"],
        message: SHIFT_FORM.BREAK_PAIR_REQUIRED,
      })
      return
    }
    if (hasStart) {
      const toMinutes = (hhmm: string) => {
        const [hours, minutes] = hhmm.split(":").map(Number)
        return hours * 60 + minutes
      }
      const start = toMinutes(values.startTime)
      const end = toMinutes(values.endTime)
      const breakStart = toMinutes(values.breakStartTime)
      const breakEnd = toMinutes(values.breakEndTime)
      const dayMinutes = 1440
      const shiftDuration = end >= start ? end - start : dayMinutes - start + end
      const breakStartOffset = (breakStart - start + dayMinutes) % dayMinutes
      const breakEndOffset = (breakEnd - start + dayMinutes) % dayMinutes
      if (!(
        breakStartOffset > 0 &&
        breakStartOffset < breakEndOffset &&
        breakEndOffset < shiftDuration
      )) {
        context.addIssue({
          code: "custom",
          path: ["breakStartTime"],
          message: SHIFT_FORM.BREAK_OUTSIDE_SHIFT,
        })
      }
    }
  })

export type ShiftFormValues = z.infer<typeof shiftFormSchema>

/** Extracts API error message for shift create/update toasts. */
export function getShiftMutationError(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) return fallback
  return error.response?.data?.error?.message ?? error.response?.data?.message ?? fallback
}

/** Builds GPS payload — null clears geofence on update; undefined leaves it unchanged. */
export function buildGpsPayload(
  values: ShiftFormValues,
  options: { isUpdate: boolean; hadGps: boolean },
): IGpsConfig | null | undefined {
  if (!values.requireGps) {
    return options.isUpdate || options.hadGps ? null : undefined
  }
  const { gpsLat, gpsLng, gpsRadiusMeters } = values
  if (gpsLat != null && gpsLng != null && gpsRadiusMeters != null) {
    return { lat: gpsLat, lng: gpsLng, radiusMeters: gpsRadiusMeters }
  }
  if (options.isUpdate && options.hadGps) return null
  return undefined
}
