import { PageCard } from "@/components/common"
import { PROJECT_DONUT_GEOMETRY } from "@/hooks/project/use-project-overview-tab"
import { useLocale } from "@/hooks/use-locale"

import { TrendingUp } from "lucide-react"

/** Props contract for `ProjectProgressCard`. */
export interface IProjectProgressCardProps {
  done: number
  totalTasksCount: number
  completionRate: number
}

/**
 * Renders the circular completion-rate gauge card for the project overview tab.
 *
 * @param props - Completed task count, total tasks, and integer completion percentage (`IProjectProgressCardProps`).
 */
export function ProjectProgressCard({
  done,
  totalTasksCount,
  completionRate,
}: IProjectProgressCardProps) {
  const { t } = useLocale()
  const { RADIUS, CIRCUMFERENCE } = PROJECT_DONUT_GEOMETRY

  return (
    <PageCard className="p-6 flex flex-col items-center justify-center text-center relative overflow-hidden bg-linear-to-br from-card to-card/50">
      <div className="absolute top-3 left-4 flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
        <TrendingUp className="size-3.5 text-emerald-500" />
        {t("project:coreDashboard.overview.progressTitle")}
      </div>
      <div className="relative flex items-center justify-center my-6">
        <svg className="size-32 transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            className="stroke-muted/30"
            strokeWidth="10"
            fill="transparent"
          />
          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            className="stroke-emerald-500 transition-all duration-500"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - completionRate / 100)}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-foreground">{completionRate}%</span>
          <span className="text-[10px] text-muted-foreground font-medium">
            {t("project:coreDashboard.overview.completedLabel")}
          </span>
        </div>
      </div>
      <div className="text-xs font-semibold text-muted-foreground">
        {t("project:coreDashboard.overview.completedSummaryStart")}{" "}
        <span className="text-emerald-500 font-bold">{done}</span>{" "}
        {t("project:coreDashboard.overview.completedSummaryOf")}{" "}
        <span className="text-foreground font-bold">{totalTasksCount}</span>{" "}
        {t("project:coreDashboard.overview.completedSummaryTasks")}
      </div>
    </PageCard>
  )
}
