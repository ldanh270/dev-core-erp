/** Time conversion constants mirrored from backend attendance rules. */
export const ATTENDANCE_TIME_RULES = {
  TIME_ZONE: "Asia/Ho_Chi_Minh",
  MINUTES_PER_HOUR: 60,
  MINUTES_PER_DAY: 1440,
} as const

/** Presentation rules shared by weekly and monthly attendance matrices. */
export const ATTENDANCE_MATRIX_UI = {
  WEEKDAY_LABELS: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
} as const

/** Shift form defaults and constraints mirrored from backend validation. */
export const WORKING_SHIFT_FORM_RULES = {
  TIME_INPUT_PATTERN: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/,
  DEFAULT_START_TIME: "08:00",
  DEFAULT_END_TIME: "17:00",
  DEFAULT_BREAK_START_TIME: "12:00",
  DEFAULT_BREAK_END_TIME: "13:00",
  DEFAULT_WORK_DAY_VALUE: "1",
  MIN_WORK_DAY_VALUE: 0.01,
  MAX_WORK_DAY_VALUE: 5,
  WORK_DAY_VALUE_STEP: "0.01",
  TABLE_COLUMN_COUNT: 8,
} as const

/** GPS geofence floor for shift setup UI — must stay in sync with backend. */
export const ATTENDANCE_GPS_RULES = {
  /** Minimum radius (m) before GPS jitter rejects valid onsite PT / full-time check-ins. */
  MIN_GEOFENCE_RADIUS_METERS: 10,
  /** Default company geofence shown when a shift has no custom GPS radius. */
  DEFAULT_RADIUS_METERS: 500,
} as const
