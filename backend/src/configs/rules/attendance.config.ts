const DEFAULT_TIMEZONE_FALLBACK = "Asia/Ho_Chi_Minh"

function resolveDefaultAttendanceTimeZone(): string {
  const configured = process.env.DEFAULT_TIMEZONE?.trim()
  if (!configured) return DEFAULT_TIMEZONE_FALLBACK
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: configured })
    return configured
  } catch {
    return DEFAULT_TIMEZONE_FALLBACK
  }
}

/** Time constants for attendance duration math and punch deduplication. */
export const ATTENDANCE_TIME_RULES = {
  TIME_ZONE: resolveDefaultAttendanceTimeZone(),
  /** Suppress duplicate biometric/scanner taps inside this window. */
  DUPLICATE_PUNCH_DEBOUNCE_SECONDS: 60,
  /** Canonical conversion used by attendance totals and payroll formula context. */
  MINUTES_PER_HOUR: 60,
  MINUTES_PER_DAY: 1440,
  MILLISECONDS_PER_SECOND: 1000,
  MILLISECONDS_PER_MINUTE: 60000,
  MILLISECONDS_PER_DAY: 86_400_000,
} as const

/** Bounded workforce load for the admin attendance matrix. */
export const ATTENDANCE_MATRIX_RULES = {
  MAX_EMPLOYEES: 10000,
  DAYS_PER_WEEK: 7,
  MONDAY_OFFSET_BASE: 6,
} as const

/** Working-shift boundaries stored as minutes from local midnight. */
export const WORKING_SHIFT_RULES = {
  MIN_MINUTES_FROM_MIDNIGHT: 0,
  MAX_MINUTES_FROM_MIDNIGHT: 1440,
  TIME_INPUT_PATTERN: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/,
  DEFAULT_WORK_DAY_VALUE: 1,
  MAX_WORK_DAY_VALUE: 5,
} as const

/** Default onsite attendance point: FPT University Da Nang campus. */
export const DEFAULT_ATTENDANCE_LOCATION = {
  LATITUDE: 15.96751,
  LONGITUDE: 108.26052,
  RADIUS_METERS: 500,
} as const

/** Validation limits shared by application schemas and services. */
export const APPLICATION_RULES = {
  MAX_DURATION_MINUTES: 480,
  MAX_BULK_SUBMISSIONS: 100,
} as const

/** Earth-radius and conversion values for Haversine GPS distance checks. */
export const ATTENDANCE_GPS_RULES = {
  EARTH_RADIUS_METERS: 6371000,
  DEGREES_TO_RADIANS_DIVISOR: 180,
  /** Floor for shift geofence + onsite PT check-in — avoids GPS drift false negatives. */
  MIN_GEOFENCE_RADIUS_METERS: 10,
} as const
