import { QuickLink } from "@/components/features/recruitment/QuickLink"
import { ROUTES } from "@/config/routes.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { CheckCircle, FileText, TrendingUp, Users } from "lucide-react"

/**
 * Props for RecruitmentQuickLinks component.
 */
export interface IRecruitmentQuickLinksProps {
  pendingReqCount?: number
}

/**
 * Presenter grid displaying navigation shortcuts and actionable recruitment items.
 */
export function RecruitmentQuickLinks({ pendingReqCount = 0 }: IRecruitmentQuickLinksProps) {
  const { t } = useLocale()

  return (
    <div>
      <h3 className={cn(TYPOGRAPHY.TABLE_HEADER, "mb-3")}>
        {t("recruitment:coreDashboard.dashboard.quickLinks.heading")}
      </h3>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <QuickLink
          title={t("recruitment:coreDashboard.dashboard.quickLinks.requisitionsTitle")}
          description={t("recruitment:coreDashboard.dashboard.quickLinks.requisitionsDescription")}
          icon={FileText}
          to={ROUTES.RECRUITMENT.REQUISITIONS}
          count={pendingReqCount}
        />
        <QuickLink
          title={t("recruitment:coreDashboard.dashboard.quickLinks.candidatesTitle")}
          description={t("recruitment:coreDashboard.dashboard.quickLinks.candidatesDescription")}
          icon={Users}
          to={ROUTES.RECRUITMENT.CANDIDATES}
        />
        <QuickLink
          title={t("recruitment:coreDashboard.dashboard.quickLinks.myInterviewsTitle")}
          description={t("recruitment:coreDashboard.dashboard.quickLinks.myInterviewsDescription")}
          icon={TrendingUp}
          to={ROUTES.RECRUITMENT.MY_INTERVIEWS}
        />
        <QuickLink
          title={t("recruitment:coreDashboard.dashboard.quickLinks.applicantIntakeTitle")}
          description={t(
            "recruitment:coreDashboard.dashboard.quickLinks.applicantIntakeDescription",
          )}
          icon={CheckCircle}
          to={ROUTES.RECRUITMENT.APPLICANT_INTAKE}
        />
      </div>
    </div>
  )
}
