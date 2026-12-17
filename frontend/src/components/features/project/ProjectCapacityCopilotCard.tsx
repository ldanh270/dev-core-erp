import { DatePicker, PageCard } from "@/components/common"
import { useProjectCapacityCopilot } from "@/hooks/project/use-project-capacity-copilot"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectMember } from "@/types/project.types"

import { Brain, RefreshCw } from "lucide-react"

import { ProjectCapacityMetricsGrid } from "./ProjectCapacityMetricsGrid"

/** Props for the per-project capacity forecast card. */
export interface IProjectCapacityCopilotCardProps {
  projectId: string
  members: IProjectMember[]
  dealTargetPercent: number | null
}

/**
 * Renders the Part-time Capacity Copilot forecast card.
 * UI only; week math and query logic live in `useProjectCapacityCopilot`.
 *
 * @param props - Project ID, assigned members, and optional deal target percentage.
 */
export function ProjectCapacityCopilotCard({
  projectId,
  members,
  dealTargetPercent,
}: IProjectCapacityCopilotCardProps) {
  const { t } = useLocale()
  const {
    canForecastCapacity,
    hasDealTargetPercent,
    weekStart,
    forecastWeekLabel,
    weekModeTitle,
    weekModeDescription,
    forecast,
    isLoading,
    isFetching,
    errorMessage,
    handleWeekChange,
  } = useProjectCapacityCopilot({ projectId, members, dealTargetPercent })

  return !canForecastCapacity ? null : (
    <PageCard className="p-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-foreground flex items-center gap-1.5">
              <Brain className="size-4 text-primary" />
              {t("project:coreDashboard.capacityCopilot.cardTitle")}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {t("project:coreDashboard.capacityCopilot.cardDescription")}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {weekModeTitle}
            </span>
            <DatePicker
              value={weekStart}
              onChange={handleWeekChange}
              size="sm"
              triggerClassName="w-40"
            />
            <span className="text-xs font-medium text-muted-foreground">{forecastWeekLabel}</span>
            <span className="max-w-64 text-right text-[10px] text-muted-foreground">
              {weekModeDescription}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border p-3 bg-muted/20 max-w-sm text-xs text-muted-foreground">
          {t("project:coreDashboard.capacityCopilot.targetInfoBanner")}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/20 px-3 py-2">
            <RefreshCw className={`size-4 text-primary ${isFetching ? "animate-spin" : ""}`} />
            {t("project:coreDashboard.capacityCopilot.cronBanner")}
          </span>
          {!hasDealTargetPercent && (
            <span className="rounded-full border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive">
              {t("project:coreDashboard.capacityCopilot.missingTargetWarning")}
            </span>
          )}
          {hasDealTargetPercent && errorMessage && (
            <span className="rounded-full border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive">
              {errorMessage}
            </span>
          )}
        </div>

        {!hasDealTargetPercent ? (
          <div className="rounded-lg border border-border bg-muted/20 p-4 text-xs text-muted-foreground">
            {t("project:coreDashboard.capacityCopilot.missingTargetPlaceholder")}
          </div>
        ) : isLoading ? (
          <div className="rounded-lg border border-border bg-muted/20 p-4 text-xs text-muted-foreground">
            {t("project:coreDashboard.capacityCopilot.autoForecastLoading")}
          </div>
        ) : (
          forecast && (
            <div className="space-y-4 border-t border-border pt-4">
              <ProjectCapacityMetricsGrid forecast={forecast} />
              <div className="rounded-lg border border-border overflow-hidden">
                {forecast.roles.map((role) => (
                  <div
                    key={role.roleCode}
                    className="grid grid-cols-2 gap-2 px-3 py-2 border-b border-border last:border-b-0 text-xs"
                  >
                    <span className="font-semibold text-foreground">{role.roleName}</span>
                    <span>
                      {t("project:coreDashboard.capacityCopilot.roleForecastHours", {
                        hours: role.effectiveHours,
                      })}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {forecast.recommendations.map((recommendation) => (
                  <p
                    key={recommendation}
                    className="rounded-lg bg-muted/20 border border-border px-3 py-2 text-xs text-muted-foreground"
                  >
                    {recommendation}
                  </p>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </PageCard>
  )
}
