import { ATTENDANCE_ERROR_MESSAGES } from "@/configs/messages/attendance.message.ts"
import { ATTENDANCE_GPS_RULES } from "@/configs/rules/attendance.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { ATTENDANCE_LAYERS } from "@/constants/attendance.constants.ts"
import type { IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import { AppError } from "@/utils/error.util.ts"

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / ATTENDANCE_GPS_RULES.DEGREES_TO_RADIANS_DIVISOR
}

function getDistanceMeters(
  first: { lat: number; lng: number },
  second: { lat: number; lng: number },
): number {
  const latDelta = toRadians(second.lat - first.lat)
  const lngDelta = toRadians(second.lng - first.lng)
  const firstLat = toRadians(first.lat)
  const secondLat = toRadians(second.lat)
  const chord =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(firstLat) * Math.cos(secondLat) * Math.sin(lngDelta / 2) ** 2

  return (
    ATTENDANCE_GPS_RULES.EARTH_RADIUS_METERS *
    2 *
    Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord))
  )
}

/**
 * Enforces geofence checks for shifts that require GPS.
 * - `requireGps === false`: explicit opt-out, skips check.
 * - Missing lat/lng/radius when GPS is required: fails loudly instead of falling back to test coordinates.
 */
export function assertWithinShiftGps(
  location: { lat: number; lng: number },
  shift: IAttendanceShiftDTO | null | undefined,
): void {
  if (!shift) {
    return
  }

  if (shift.requireGps === false) {
    return
  }

  const { gpsLat, gpsLng, gpsRadiusMeters } = shift
  if (gpsLat == null || gpsLng == null || gpsRadiusMeters == null) {
    throw new AppError(
      ATTENDANCE_ERROR_MESSAGES.SHIFT_GPS_NOT_CONFIGURED,
      HttpStatusCode.UNPROCESSABLE_ENTITY,
      ATTENDANCE_LAYERS.SERVICE,
    )
  }

  const distanceMeters = getDistanceMeters(location, {
    lat: gpsLat,
    lng: gpsLng,
  })

  if (distanceMeters > gpsRadiusMeters) {
    throw new AppError(
      ATTENDANCE_ERROR_MESSAGES.OUTSIDE_GPS_RADIUS,
      HttpStatusCode.BAD_REQUEST,
      ATTENDANCE_LAYERS.SERVICE,
    )
  }
}
