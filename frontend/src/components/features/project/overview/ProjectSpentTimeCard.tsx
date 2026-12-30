import { PageCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { Clock } from "lucide-react"

/** Props contract for `ProjectSpentTimeCard`. */
export interface IProjectSpentTimeCardProps {
  totalEstimatedHours: number
  totalSpentHours: number
}

/**
 * Renders the estimated versus logged hours comparison summary card for a project.
 *
 * @param props - Total estimated and spent hour metrics (`IProjectSpentTimeCardProps`).
 */
export function ProjectSpentTimeCard({
  totalEstimatedHours,
  totalSpentHours,
}: IProjectSpentTimeCardProps) {
  const { t } = useLocale()

  return (
    <PageCard className="p-6">
      <h3 className="font-bold text-base text-foreground mb-4 border-b border-border pb-2 flex items-center gap-1.5">
        <Clock className="size-4 text-muted-foreground" />
        {t("project:coreDashboard.overview.spentTimeTitle")}
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border p-4 bg-muted/20 flex flex-col justify-center">
          <span className="text-xs text-muted-foreground font-semibold">
            {t("project:coreDashboard.overview.estimatedLabel")}
          </span>
          <span className="text-2xl font-black mt-1 text-foreground">
            {totalEstimatedHours.toFixed(1)}{" "}
            <span className="text-xs font-normal">
              {t("project:coreDashboard.overview.hoursUnit")}
            </span>
          </span>
        </div>
        <div className="rounded-xl border border-border p-4 bg-primary/5 flex flex-col justify-center">
          <span className="text-xs text-primary font-semibold">
            {t("project:coreDashboard.overview.spentLabel")}
          </span>
          <span className="text-2xl font-black mt-1 text-primary">
            {totalSpentHours.toFixed(1)}{" "}
            <span className="text-xs font-normal">
              {t("project:coreDashboard.overview.hoursUnit")}
            </span>
          </span>
        </div>
      </div>
    </PageCard>
  )
}
