import { ATTENDANCE_STATUS, type IAttendanceStatus } from "@/config/entities/attendance.config"
import { useAttendanceRecords } from "@/hooks/attendance/use-attendance"
import { useLocale } from "@/hooks/use-locale"
import { attendanceApi } from "@/lib/api/attendance.api"
import { toast } from "@/lib/toast"
import type { IAttendanceRecord } from "@/types/attendance.types"
import { getCurrentMonthRange } from "@/utils/attendance/get-current-month-range"
import {
  EXPORT_FORMAT,
  type ExportFormat,
  convertCsvBlobToXlsxBlob,
  downloadBlob,
} from "@/utils/export"

import { useCallback, useMemo, useState } from "react"

import { isSameDay } from "date-fns"

export interface ISelectedEmployeeSummary {
  id: string
  fullName: string
  email?: string
}

/** Projects a raw employee record into the minimal summary shape required by the attendance inspector. */
export function toSelectedEmployee(record: IAttendanceRecord): ISelectedEmployeeSummary {
  return {
    id: record.employeeId,
    fullName: record.employee?.fullName ?? record.employeeId,
    email: record.employee?.email,
  }
}

/**
 * Custom hook encapsulating Admin Attendance Dashboard data fetching, stats, and export logic.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useAdminAttendanceDashboard() {
  const { t } = useLocale()
  const [startDate, setStartDate] = useState(() => getCurrentMonthRange().startDate)
  const [endDate, setEndDate] = useState(() => getCurrentMonthRange().endDate)
  const [statusFilter, setStatusFilter] = useState<IAttendanceStatus | "all">("all")
  const [selectedEmployee, setSelectedEmployee] = useState<ISelectedEmployeeSummary | null>(null)

  const query = useMemo(
    () => ({
      startDate,
      endDate,
      ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    }),
    [startDate, endDate, statusFilter],
  )

  const { data: records, isLoading, isError } = useAttendanceRecords(query)

  const today = new Date()
  const todayRecords = records?.filter((r) => isSameDay(new Date(r.date), today)) ?? []

  const presentToday = todayRecords.filter((r) => r.checkInAt).length
  const lateToday = todayRecords.filter((r) => r.status === ATTENDANCE_STATUS.LATE).length
  const absentToday = todayRecords.filter((r) => r.status === ATTENDANCE_STATUS.ABSENT).length
  const openCheckoutToday = todayRecords.filter((r) => r.checkInAt && !r.checkOutAt)

  const attentionRecords = useMemo(() => {
    return (
      records?.filter(
        (record) =>
          (record.checkInAt && !record.checkOutAt) ||
          record.status === ATTENDANCE_STATUS.LATE ||
          record.status === ATTENDANCE_STATUS.EARLY_LEAVE ||
          record.status === ATTENDANCE_STATUS.OVERTIME ||
          record.earlyLeaveMinutes > 0 ||
          record.overtimeMinutes > 0,
      ) ?? []
    )
  }, [records])

  const handleExport = useCallback(
    async (format: ExportFormat = EXPORT_FORMAT.XLSX) => {
      try {
        const csvBlob = await attendanceApi.downloadExportCsv({
          startDate,
          endDate,
          ...(statusFilter !== "all" ? { status: statusFilter } : {}),
        })
        const baseName = `attendance_export_${startDate}_to_${endDate}`
        if (format === EXPORT_FORMAT.XLSX) {
          const xlsxBlob = await convertCsvBlobToXlsxBlob(csvBlob, "Attendance")
          downloadBlob(xlsxBlob, `${baseName}.xlsx`)
        } else {
          downloadBlob(csvBlob, `${baseName}.csv`)
        }
        toast.success(t("actions.exportSuccess"))
      } catch {
        toast.error(t("actions.exportError"))
      }
    },
    [startDate, endDate, statusFilter, t],
  )

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    statusFilter,
    setStatusFilter,
    selectedEmployee,
    setSelectedEmployee,
    records,
    isLoading,
    isError,
    presentToday,
    lateToday,
    absentToday,
    openCheckoutToday,
    attentionRecords,
    handleExport,
  }
}
