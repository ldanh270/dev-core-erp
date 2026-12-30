import { i18n } from "@/i18n"

/**
 * Centralized user-facing attendance copy backed by reactive i18next getters.
 * Mirrors backend attendance message constants for consistent notifications.
 */
export const ATTENDANCE_MESSAGES = {
  ERRORS: {
    get SCAN_FAILED(): string {
      return i18n.t("attendance:scannerCalendar.messages.errors.scanFailed")
    },
  },
  SHIFT_FORM: {
    get NAME_MIN_LENGTH(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.nameMinLength")
    },
    get TIME_FORMAT(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.timeFormat")
    },
    get BREAK_PAIR_REQUIRED(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.breakPairRequired")
    },
    get BREAK_OUTSIDE_SHIFT(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.breakOutsideShift")
    },
    get WORK_DAY_VALUE_RANGE(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.workDayValueRange")
    },
    get LATITUDE_NUMBER(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.latitudeNumber")
    },
    get LONGITUDE_NUMBER(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.longitudeNumber")
    },
    get RADIUS_NUMBER(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.radiusNumber")
    },
    get CREATE_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.createSuccess")
    },
    get UPDATE_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.updateSuccess")
    },
    get CREATE_ERROR(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.createError")
    },
    get UPDATE_ERROR(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftForm.updateError")
    },
  },
  SHIFT_MANAGEMENT: {
    get DELETE_CONFIRM(): string {
      return i18n.t("attendance:scannerCalendar.messages.shiftManagement.deleteConfirm")
    },
  },
  HOLIDAYS: {
    CREATE_SUCCESS: (count: number): string =>
      i18n.t("attendance:scannerCalendar.messages.holidays.createSuccess", { count }),
    get CREATE_ERROR(): string {
      return i18n.t("attendance:scannerCalendar.messages.holidays.createError")
    },
    get UPDATE_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.holidays.updateSuccess")
    },
    get DELETE_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.holidays.deleteSuccess")
    },
    SCOPE_POSITION: (name: string): string =>
      i18n.t("attendance:scannerCalendar.messages.holidays.scopePosition", { name }),
    SCOPE_EMPLOYEES: (count: number): string =>
      i18n.t("attendance:scannerCalendar.messages.holidays.scopeEmployees", { count }),
  },
  WEEKLY_SCHEDULES: {
    get DELETE_CONFIRM(): string {
      return i18n.t("attendance:scannerCalendar.messages.weeklySchedules.deleteConfirm")
    },
    get DELETE_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.weeklySchedules.deleteSuccess")
    },
    get CONFIG_INVALID_DAY(): string {
      return i18n.t("attendance:scannerCalendar.messages.weeklySchedules.configInvalidDay")
    },
    get CONFIG_SAVE_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.weeklySchedules.configSaveSuccess")
    },
    get CONFIG_SAVE_ERROR(): string {
      return i18n.t("attendance:scannerCalendar.messages.weeklySchedules.configSaveError")
    },
  },
  SCANNER: {
    get TITLE(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.title")
    },
    get TODAY_SHIFT(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.todayShift")
    },
    get SHIFT_NAME(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.shiftName")
    },
    get WORK_WINDOW(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.workWindow")
    },
    get CHECK_IN_WINDOW(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkInWindow")
    },
    get CHECK_OUT_WINDOW(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkOutWindow")
    },
    get CHECK_OUT_FROM(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkOutFrom")
    },
    get NO_GPS_CONFIGURED(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.noGpsConfigured")
    },
    GPS_RADIUS_LABEL: (radius: number, locationName: string): string =>
      i18n.t("attendance:scannerCalendar.messages.scanner.gpsRadiusLabel", {
        radius,
        locationName,
      }),
    GPS_COORDINATE_LABEL: (lat: number, lng: number): string =>
      i18n.t("attendance:scannerCalendar.messages.scanner.gpsCoordinateLabel", {
        lat: lat.toFixed(5),
        lng: lng.toFixed(5),
      }),
    get DEFAULT_CAMPUS_LOCATION(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.defaultCampusLocation")
    },
    get NO_SHIFT_TODAY(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.noShiftToday")
    },
    get GEO_NOT_SUPPORTED(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.geoNotSupported")
    },
    get GEO_PERMISSION_DENIED(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.geoPermissionDenied")
    },
    get GEO_LOCATING(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.geoLocating")
    },
    // Keep this short: the shift card already shows the allowed radius/location above.
    get GEO_READY(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.geoReady")
    },
    get GEO_MISSING(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.geoMissing")
    },
    get GEO_PERMISSION_HINT(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.geoPermissionHint")
    },
    get CHECK_IN_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkInSuccess")
    },
    get CHECK_OUT_SUCCESS(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkOutSuccess")
    },
    get CHECK_IN_LABEL(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkInLabel")
    },
    get CHECK_OUT_LABEL(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.checkOutLabel")
    },
    get NO_SHIFT_ACTION_LABEL(): string {
      return i18n.t("attendance:scannerCalendar.messages.scanner.noShiftActionLabel")
    },
    PROCESSING: (actionLabel: string): string =>
      i18n.t("attendance:scannerCalendar.messages.scanner.processing", { actionLabel }),
  },
}
