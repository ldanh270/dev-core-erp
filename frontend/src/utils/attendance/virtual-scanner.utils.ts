import { MAP_INITIAL_CENTER } from "@/config/map.config"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { ATTENDANCE_TIME_RULES } from "@/config/rules/attendance.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import type { IAttendanceRecord, IWorkingShift } from "@/types/attendance.types"
import { minutesToDayTime } from "@/utils/attendance/minutes-to-day-time"

const LOCATION_CACHE_TTL_MS = 30 * 60 * 1000
const LOCATION_MATCH_PRECISION = 0.0001
/** Maximum wait duration in milliseconds when acquiring browser geolocation for virtual punch-in. */
export const GEOLOCATION_TIMEOUT_MS = 10_000

export type ScanAction = "check_in" | "check_out"

export interface ITodayShiftInfo {
  name: string
  workWindow: string
  checkInWindow: string
  checkOutWindow: string
  gpsLabel: string
  timezone: string
}

/** Caches the last resolved GPS coordinates in browser storage to speed up subsequent attendance scans. */
export function persistScannerLocation(location: { lat: number; lng: number }) {
  const data = JSON.stringify({ ...location, timestamp: Date.now() })
  localStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.LOCATION_CACHE, btoa(data))
}

/** Reads previously cached GPS coordinates from storage when still within the freshness window. */
export function readCachedScannerLocation(): { lat: number; lng: number } | null {
  const cached = localStorage.getItem(SYSTEM_CONFIG.STORAGE_KEYS.LOCATION_CACHE)
  if (!cached) return null

  try {
    const decoded = atob(cached)
    const parsed = JSON.parse(decoded) as { lat: number; lng: number; timestamp?: number }
    // Cached GPS is only a UI hint; each scan still requests a fresh browser position.
    if (Date.now() - (parsed.timestamp ?? 0) > LOCATION_CACHE_TTL_MS) {
      localStorage.removeItem(SYSTEM_CONFIG.STORAGE_KEYS.LOCATION_CACHE)
      return null
    }
    return { lat: parsed.lat, lng: parsed.lng }
  } catch {
    return null
  }
}

/** Maps backend attendance scan error codes (geofence, duplicate punch, no shift) to localized user messages. */
export function getScannerApiErrorMessage(error: unknown, fallback: string): string {
  const err = error as { response?: { data?: { error?: { message?: string } } } }
  return err.response?.data?.error?.message ?? fallback
}

/** Derives today shift window display metadata and grace thresholds from the active attendance dashboard payload. */
export function buildTodayShiftInfo(
  scheduleShift?: Partial<IWorkingShift>,
): ITodayShiftInfo | null {
  const shiftName = scheduleShift?.name
  const startTime = scheduleShift?.startTime
  const endTime = scheduleShift?.endTime

  if (!shiftName || startTime == null || endTime == null) {
    return null
  }

  const radius = scheduleShift.gpsRadiusMeters
  const lat = scheduleShift.gpsLat
  const lng = scheduleShift.gpsLng
  const durationMinutes = endTime >= startTime ? endTime - startTime : 1440 - startTime + endTime
  const midpointMinutes = (startTime + Math.round(durationMinutes / 2)) % 1440

  return {
    name: shiftName,
    workWindow: `${minutesToDayTime(startTime)} - ${minutesToDayTime(endTime)}`,
    checkInWindow: `${minutesToDayTime(startTime)} - ${minutesToDayTime(midpointMinutes)}`,
    checkOutWindow: `${ATTENDANCE_MESSAGES.SCANNER.CHECK_OUT_FROM} ${minutesToDayTime(midpointMinutes)}`,
    gpsLabel: buildScannerGpsLabel(radius, lat, lng, scheduleShift.requireGps),
    timezone: scheduleShift.timezone ?? ATTENDANCE_TIME_RULES.TIME_ZONE,
  }
}

function buildScannerGpsLabel(
  radius: number | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined,
  requireGps?: boolean,
): string {
  if (requireGps === false) {
    return "Không yêu cầu GPS"
  }
  if (radius == null || lat == null || lng == null) {
    return ATTENDANCE_MESSAGES.SCANNER.NO_GPS_CONFIGURED
  }

  // Show the campus name for the configured default geofence; raw coordinates are only
  // useful for custom locations that HR deliberately configured.
  const locationName =
    Math.abs(lat - MAP_INITIAL_CENTER.lat) <= LOCATION_MATCH_PRECISION &&
    Math.abs(lng - MAP_INITIAL_CENTER.lng) <= LOCATION_MATCH_PRECISION
      ? ATTENDANCE_MESSAGES.SCANNER.DEFAULT_CAMPUS_LOCATION
      : ATTENDANCE_MESSAGES.SCANNER.GPS_COORDINATE_LABEL(lat, lng)

  return ATTENDANCE_MESSAGES.SCANNER.GPS_RADIUS_LABEL(radius, locationName)
}

/** Determines the next expected punch action label (check-in vs check-out) from today recorded punches. */
export function resolveNextScanAction(records?: IAttendanceRecord[]): ScanAction {
  // Only an open record flips the button to Checkout. Completed same-day records must not
  // trap the scanner in checkout mode after a successful checkout.
  const openRecord = records?.find((record) => record.checkInAt && !record.checkOutAt)
  if (openRecord) return "check_out"

  return "check_in"
}

/** Acquires current browser geolocation coordinates with timeout handling and cached-location fallback. */
export function getCurrentScannerLocation(): Promise<{ lat: number; lng: number }> {
  if (!("geolocation" in navigator)) {
    return Promise.reject(new Error("Geolocation is not supported"))
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      reject,
      { enableHighAccuracy: true, timeout: GEOLOCATION_TIMEOUT_MS, maximumAge: 0 },
    )
  })
}
