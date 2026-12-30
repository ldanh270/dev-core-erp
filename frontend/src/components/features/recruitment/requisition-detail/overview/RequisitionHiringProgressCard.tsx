import { PageCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { TrendingUp } from "lucide-react"

/** Props contract for `RequisitionHiringProgressCard`. */
export interface IRequisitionHiringProgressCardProps {
  headcount: number
  hiredCount: number
  completionRate: number
  circumference: number
}

/**
 * Pure presentational card rendering circular SVG hiring progress towards the target headcount.
 */
export function RequisitionHiringProgressCard({
  headcount,
  hiredCount,
  completionRate,
  circumference,
}: IRequisitionHiringProgressCardProps) {
  const { t } = useLocale()

  return (
    <PageCard className="col-span-12 flex flex-col items-center justify-center overflow-hidden border border-border/60 bg-linear-to-br from-card to-card/50 p-6 text-center transition-all hover:shadow-md lg:col-span-4 relative">
      <div className="absolute left-4 top-3 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <TrendingUp className="size-3.5 text-emerald-500" />
        {t("recruitment:coreDashboard.requisitionDetail.overview.hiringProgress")}
      </div>
      <div className="relative my-6 flex items-center justify-center">
        <svg className="size-32 -rotate-90 transform">
          <circle
            cx="64"
            cy="64"
            r="50"
            className="stroke-muted/30"
            strokeWidth="10"
            fill="transparent"
          />
          <circle
            cx="64"
            cy="64"
            r="50"
            className="stroke-emerald-500 transition-all duration-500"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - completionRate / 100)}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-foreground">{completionRate}%</span>
          <span className="text-[10px] font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.target")}
          </span>
        </div>
      </div>
      <div className="text-xs font-semibold text-muted-foreground">
        {t("recruitment:coreDashboard.requisitionDetail.overview.hiredLabel")}{" "}
        <span className="font-bold text-emerald-500">{hiredCount}</span> /{" "}
        {t("recruitment:coreDashboard.requisitionDetail.overview.targetLabel")}{" "}
        <span className="font-bold text-foreground">{headcount}</span>{" "}
        {t("recruitment:coreDashboard.requisitionDetail.overview.headcountUnit")}
      </div>
    </PageCard>
  )
}
