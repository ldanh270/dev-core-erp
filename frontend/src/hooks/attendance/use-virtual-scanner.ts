import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { ATTENDANCE_TIME_RULES } from "@/config/rules/attendance.config"
import { ATTENDANCE_KEY } from "@/hooks/attendance/use-attendance"
import { useLocale } from "@/hooks/use-locale"
import { attendanceApi, schedulesApi } from "@/lib/api/attendance.api"
import { toast } from "@/lib/toast"
import { useAuthStore } from "@/store/auth-store"
import type { User } from "@/store/auth-store"
import type { IAttendanceRecord } from "@/types/attendance.types"
import { addDays } from "@/utils/attendance/add-days"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { getWeekStart } from "@/utils/attendance/get-week-start"
import { mapPlannedWeekToScheduleDays } from "@/utils/attendance/map-planned-week-to-schedule-days.util"
import { resolveScheduleDay } from "@/utils/attendance/resolve-schedule-day"
import {
  GEOLOCATION_TIMEOUT_MS,
  type ITodayShiftInfo,
  type ScanAction,
  buildTodayShiftInfo,
  getCurrentScannerLocation,
  getScannerApiErrorMessage,
  persistScannerLocation,
  readCachedScannerLocation,
  resolveNextScanAction,
} from "@/utils/attendance/virtual-scanner.utils"

import { useEffect, useMemo, useState } from "react"

import { useQuery, useQueryClient } from "@tanstack/react-query"

/**
 * Formats a `Date` into `YYYY-MM-DD` within an IANA timezone, falling back to
 * local formatting if the browser rejects the timezone identifier.
 */
function formatDateInTimeZone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date)
  } catch {
    return formatDateParam(date)
  }
}

/**
 * Drives the employee virtual check-in/check-out scanner by resolving today's active shift,
 * caching browser geolocation coordinates, and dispatching attendance scan mutations.
 *
 * @returns Live clock, geolocation status, resolved shift/record metadata, and `handleScan`.
 */
export function useVirtualScanner(): {
  user: User | null
  currentTime: Date
  location: { lat: number; lng: number } | null
  locating: boolean
  isProcessing: boolean
  nextAction: ScanAction
  nextActionLabel: string
  todayShift: ITodayShiftInfo | null
  todayRecord: IAttendanceRecord | null
  canScan: boolean
  scanDisabledLabel: string | null
  isShiftLoading: boolean
  handleScan: () => Promise<void>
} {
  const { user } = useAuthStore()
  const { locale } = useLocale()
  const queryClient = useQueryClient()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(() =>
    readCachedScannerLocation(),
  )
  const [locating, setLocating] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const defaultToday = formatDateInTimeZone(currentTime, ATTENDANCE_TIME_RULES.TIME_ZONE)
  const defaultYesterday = formatDateInTimeZone(
    addDays(currentTime, -1),
    ATTENDANCE_TIME_RULES.TIME_ZONE,
  )
  const weekStartIso = formatDateParam(getWeekStart(currentTime))
  const { data: plannedWeek, isLoading: isPlannedWeekLoading } = useQuery({
    queryKey: ["my-planned-week", weekStartIso],
    queryFn: () => schedulesApi.getMyPlannedWeek(weekStartIso),
    enabled: Boolean(user),
  })
  const { data: schedule, isLoading: isScheduleLoading } = useQuery({
    queryKey: ["my-schedule", defaultToday],
    queryFn: () => schedulesApi.getMy(defaultToday),
    enabled: Boolean(user),
  })
  const todayShift = useMemo(() => {
    // Recompute localized shift window and geofence labels whenever locale changes.
    void locale
    // Prefer admin-generated planned week because PT assigned shifts live there first.
    // Weekly schedule is only a fallback for regular full-time template shifts.
    const plannedDay = mapPlannedWeekToScheduleDays(plannedWeek).get(currentTime.getDay())
    if (plannedDay?.shift) {
      return buildTodayShiftInfo(plannedDay.shift)
    }

    const scheduleDay = resolveScheduleDay(schedule, currentTime)
    return buildTodayShiftInfo(scheduleDay?.shift)
  }, [currentTime, locale, plannedWeek, schedule])
  const activeTimeZone = todayShift?.timezone ?? ATTENDANCE_TIME_RULES.TIME_ZONE
  const today = formatDateInTimeZone(currentTime, activeTimeZone)
  const yesterday =
    activeTimeZone === ATTENDANCE_TIME_RULES.TIME_ZONE
      ? defaultYesterday
      : formatDateInTimeZone(addDays(currentTime, -1), activeTimeZone)
  const { data: records, isLoading: isRecordsLoading } = useQuery({
    queryKey: [...ATTENDANCE_KEY, "scanner", yesterday, today],
    queryFn: () =>
      attendanceApi.getRecords({ startDate: yesterday, endDate: today, personalOnly: true }),
    enabled: Boolean(user),
  })
  const todayRecord = useMemo(
    () => records?.find((record) => record.date.slice(0, 10) === today) ?? null,
    [records, today],
  )
  const nextAction = resolveNextScanAction(records)
  const nextActionLabel =
    nextAction === "check_in"
      ? ATTENDANCE_MESSAGES.SCANNER.CHECK_IN_LABEL
      : ATTENDANCE_MESSAGES.SCANNER.CHECK_OUT_LABEL
  // Checkout remains enabled even if today's shift cannot be resolved, because the open
  // record already proves the employee is inside a valid attendance session.
  const canScan = Boolean(todayShift) || nextAction === "check_out"
  const scanDisabledLabel = canScan ? null : ATTENDANCE_MESSAGES.SCANNER.NO_SHIFT_ACTION_LABEL

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => {
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      toast.warning(ATTENDANCE_MESSAGES.SCANNER.GEO_NOT_SUPPORTED)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setLocation(coords)
        persistScannerLocation(coords)
      },
      (err) => {
        if (err.code === 1) {
          toast.warning(ATTENDANCE_MESSAGES.SCANNER.GEO_PERMISSION_DENIED)
        }
      },
      { enableHighAccuracy: true, timeout: GEOLOCATION_TIMEOUT_MS },
    )
  }, [])

  const handleScan = async () => {
    if (!canScan) {
      toast.warning(ATTENDANCE_MESSAGES.SCANNER.NO_SHIFT_TODAY)
      return
    }

    setIsProcessing(true)
    setLocating(true)

    try {
      const finalLocation = await getCurrentScannerLocation()
      setLocation(finalLocation)
      persistScannerLocation(finalLocation)
      const result = await attendanceApi.scan({ location: finalLocation })
      await queryClient.invalidateQueries({ queryKey: ATTENDANCE_KEY })
      toast.success(
        result.resolvedAction === "OUT"
          ? ATTENDANCE_MESSAGES.SCANNER.CHECK_OUT_SUCCESS
          : ATTENDANCE_MESSAGES.SCANNER.CHECK_IN_SUCCESS,
      )
    } catch (error) {
      toast.error(getScannerApiErrorMessage(error, ATTENDANCE_MESSAGES.ERRORS.SCAN_FAILED))
    } finally {
      setLocating(false)
      setIsProcessing(false)
    }
  }

  return {
    user,
    currentTime,
    location,
    locating,
    isProcessing,
    nextAction,
    nextActionLabel,
    todayShift,
    todayRecord,
    canScan,
    scanDisabledLabel,
    isShiftLoading: isPlannedWeekLoading || isScheduleLoading || isRecordsLoading,
    handleScan,
  }
}
