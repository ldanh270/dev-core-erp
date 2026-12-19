import { DashboardLayout } from "@/components/common"
import { RecruitmentChartsSection } from "@/components/features/recruitment/dashboard/RecruitmentChartsSection"
import { RecruitmentQuickLinks } from "@/components/features/recruitment/dashboard/RecruitmentQuickLinks"
import { RecruitmentStatsGrid } from "@/components/features/recruitment/dashboard/RecruitmentStatsGrid"
import { useRecruitmentDashboard } from "@/hooks/recruitment/use-recruitment-dashboard"
import { useLocale } from "@/hooks/use-locale"

/**
 * Tier 2 Page Orchestrator for the Recruitment Dashboard.
 * Declaratively composes high-level metrics, upcoming interview schedules, pipeline charts, and quick shortcuts.
 */
export default function RecruitmentDashboard() {
  const { t } = useLocale()
  const {
    reqStats,
    appStats,
    upcomingInterviews,
    offerStats,
    bgcStats,
    isLoading,
    isLoadingInterviews,
    totalApps,
  } = useRecruitmentDashboard()

  return (
    <DashboardLayout
      title={t("recruitment:coreDashboard.dashboard.title")}
      description={t("recruitment:coreDashboard.dashboard.description")}
      statsSection={
        <RecruitmentStatsGrid
          isLoading={isLoading}
          reqStats={reqStats}
          appStats={appStats}
          offerStats={offerStats}
          bgcStats={bgcStats}
        />
      }
      chartsSection={
        <RecruitmentChartsSection
          upcomingInterviews={upcomingInterviews}
          isLoadingInterviews={isLoadingInterviews}
          appStats={appStats}
          totalApps={totalApps}
        />
      }
    >
      <RecruitmentQuickLinks pendingReqCount={reqStats?.pending ?? 0} />
    </DashboardLayout>
  )
}
