import { StatCard } from "@/components/features/recruitment/StatCard"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"

import { Briefcase, CheckCircle, FileText, Users } from "lucide-react"

/**
 * Props for RecruitmentStatsGrid component.
 */
export interface IRecruitmentStatsGridProps {
  isLoading: boolean
  reqStats?: { total?: number; pending?: number }
  appStats?: { total?: number; active?: number }
  offerStats?: { total?: number; pending?: number }
  bgcStats?: { total?: number; inProgress?: number }
}

/**
 * Presenter grid displaying key high-level recruitment metric counters.
 */
export function RecruitmentStatsGrid({
  isLoading,
  reqStats,
  appStats,
  offerStats,
  bgcStats,
}: IRecruitmentStatsGridProps) {
  const { t } = useLocale()

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {isLoading ? (
        <>
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
          <Skeleton className="h-[120px] rounded-xl" />
        </>
      ) : (
        <>
          <StatCard
            title={t("recruitment:coreDashboard.dashboard.stats.requisitionsTitle")}
            value={reqStats?.total ?? 0}
            description={t("recruitment:coreDashboard.dashboard.stats.requisitionsPending", {
              count: reqStats?.pending ?? 0,
            })}
            icon={FileText}
            onClick={() => {
              routerNavigate(ROUTES.RECRUITMENT.REQUISITIONS)
            }}
          />
          <StatCard
            title={t("recruitment:coreDashboard.dashboard.stats.candidatesTitle")}
            value={appStats?.total ?? 0}
            description={t("recruitment:coreDashboard.dashboard.stats.candidatesInProgress", {
              count: appStats?.active ?? 0,
            })}
            icon={Users}
            onClick={() => {
              routerNavigate(ROUTES.RECRUITMENT.CANDIDATES)
            }}
          />
          <StatCard
            title={t("recruitment:coreDashboard.dashboard.stats.offersTitle")}
            value={offerStats?.total ?? 0}
            description={t("recruitment:coreDashboard.dashboard.stats.offersAwaitingResponse", {
              count: offerStats?.pending ?? 0,
            })}
            icon={Briefcase}
            onClick={() => {
              routerNavigate(ROUTES.RECRUITMENT.REQUISITIONS)
            }}
          />
          <StatCard
            title={t("recruitment:coreDashboard.dashboard.stats.bgcTitle")}
            value={bgcStats?.total ?? 0}
            description={t("recruitment:coreDashboard.dashboard.stats.bgcInProgress", {
              count: bgcStats?.inProgress ?? 0,
            })}
            icon={CheckCircle}
            onClick={() => {
              routerNavigate(ROUTES.RECRUITMENT.REQUISITIONS)
            }}
          />
        </>
      )}
    </div>
  )
}
