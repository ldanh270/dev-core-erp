import { DashboardLayout } from "@/components/common"
import { AttendanceDashboardStats } from "@/components/features/attendance/AttendanceDashboardStats"
import { AttendanceExportAction } from "@/components/features/attendance/AttendanceExportAction"
import { AttendanceMatrix } from "@/components/features/attendance/AttendanceMatrix"
import {
  AttendanceAttentionCards,
  AttendanceRecordsTable,
} from "@/components/features/attendance/AttendanceRecordsTable"
import { EmployeeAttendanceSummarySheet } from "@/components/features/attendance/EmployeeAttendanceSummarySheet"
import { ROLE } from "@/config/entities/employee.config"
import { ROUTES } from "@/config/routes.config"
import { useAdminAttendanceDashboard } from "@/hooks/attendance/use-admin-attendance-dashboard"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { getCurrentMonthRange } from "@/utils/attendance/get-current-month-range"

import { Navigate } from "react-router-dom"

/**
 * AttendanceDashboard Component.
 * Route guard wrapper around AdminAttendanceDashboard.
 */
export default function AttendanceDashboard() {
  const { hasPermission, hasRole } = usePermission()
  const isAuthorized = hasPermission("attendance.read") && hasRole(ROLE.ADMIN)

  return !isAuthorized ? (
    <Navigate to={ROUTES.ATTENDANCE.MY_SCHEDULE} replace />
  ) : (
    <AdminAttendanceDashboard />
  )
}

/**
 * AdminAttendanceDashboard Component.
 * Pure orchestrator shell connecting useAdminAttendanceDashboard hook with T3 presenters.
 */
function AdminAttendanceDashboard() {
  const { t } = useLocale()
  const {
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
  } = useAdminAttendanceDashboard()

  const correctedTodayCount = records?.filter((r) => r.correctedByApplication).length ?? 0

  return (
    <>
      <DashboardLayout
        title={t("attendance:recordsSummary.dashboardPage.title")}
        description={t("attendance:recordsSummary.dashboardPage.description")}
        actions={<AttendanceExportAction onExport={handleExport} />}
        statsSection={
          <AttendanceDashboardStats
            totalRecords={records?.length}
            presentToday={presentToday}
            lateToday={lateToday}
            absentToday={absentToday}
          />
        }
        chartsSection={<AttendanceMatrix />}
      >
        <AttendanceAttentionCards
          openCheckoutCount={openCheckoutToday.length}
          attentionRecordsCount={attentionRecords.length}
          correctedCount={correctedTodayCount}
        />

        <AttendanceRecordsTable
          records={records}
          isLoading={isLoading}
          isError={isError}
          startDate={startDate}
          endDate={endDate}
          statusFilter={statusFilter}
          onDateChange={({ startDate: s, endDate: e }) => {
            if (s) setStartDate(s)
            if (e) setEndDate(e)
          }}
          onStatusFilterChange={setStatusFilter}
          onResetFilters={() => {
            const range = getCurrentMonthRange()
            setStartDate(range.startDate)
            setEndDate(range.endDate)
            setStatusFilter("all")
          }}
          selectedEmployee={selectedEmployee}
          onSelectEmployee={setSelectedEmployee}
        />
      </DashboardLayout>

      <EmployeeAttendanceSummarySheet
        employee={selectedEmployee}
        onClose={() => {
          setSelectedEmployee(null)
        }}
      />
    </>
  )
}
