import { DashboardLayout } from "@/components/common"
import { SecurityDashboardActions } from "@/components/features/security/SecurityDashboardActions"
import { SecurityDashboardError } from "@/components/features/security/SecurityDashboardError"
import { SecurityDashboardLoading } from "@/components/features/security/SecurityDashboardLoading"
import { SecurityEventsSection } from "@/components/features/security/SecurityEventsSection"
import { SecurityStatsRow } from "@/components/features/security/SecurityStatsRow"
import { useSecurityDashboard } from "@/hooks/security/use-security-dashboard"

/**
 * SecurityDashboard page component.
 * Pure orchestrator monitoring authentication telemetry, account lockouts, and permission changes.
 */
export default function SecurityDashboard() {
  const { timeRange, setTimeRange, data, isLoading, isError, handleRefresh } =
    useSecurityDashboard()

  return (
    <DashboardLayout
      title="Tổng quan bảo mật"
      description="Theo dõi trạng thái tài khoản và nhật ký hoạt động quan trọng."
      isLoading={isLoading}
      isError={isError || !data}
      loadingFallback={<SecurityDashboardLoading />}
      errorFallback={<SecurityDashboardError onRetry={handleRefresh} />}
      actions={
        <SecurityDashboardActions
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
          onRefresh={handleRefresh}
        />
      }
      statsSection={
        data ? (
          <SecurityStatsRow
            timeRange={timeRange}
            lockedAccountsCount={data.lockedAccountsCount}
            failedLoginsToday={data.failedLoginsToday}
            successfulLoginsToday={data.successfulLoginsToday}
          />
        ) : undefined
      }
    >
      {data && (
        <SecurityEventsSection
          recentSecurityEvents={data.recentSecurityEvents}
          recentRoleEvents={data.recentRoleEvents}
        />
      )}
    </DashboardLayout>
  )
}
