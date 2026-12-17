import { Badge } from "@/components/ui/badge"
import {
  CAPACITY_CONFIDENCE_LEVEL,
  type CapacityConfidenceLevel,
} from "@/config/rules/capacity-copilot.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { CAPACITY_PERCENT_WARNING_THRESHOLD } from "@/hooks/project/use-project-capacity-board"
import { useLocale } from "@/hooks/use-locale"
import { i18n } from "@/i18n"
import { cn } from "@/lib/utils"
import type {
  ICapacityBoardProjectSnapshot,
  ICapacityForecastResult,
} from "@/types/capacity-copilot.types"

import { Info } from "lucide-react"

/** Props for rendering a single project forecast row on the capacity board. */
export interface ICapacityBoardForecastRowProps {
  item: ICapacityBoardProjectSnapshot
}

const getConfidenceLabel = (confidenceLevel: CapacityConfidenceLevel): string => {
  if (confidenceLevel === CAPACITY_CONFIDENCE_LEVEL.HIGH) {
    return i18n.t("project:coreDashboard.capacityCopilot.confidenceHigh")
  }
  if (confidenceLevel === CAPACITY_CONFIDENCE_LEVEL.MEDIUM) {
    return i18n.t("project:coreDashboard.capacityCopilot.confidenceMedium")
  }
  return i18n.t("project:coreDashboard.capacityCopilot.confidenceLow")
}

const getWeakestRoleName = (forecast: ICapacityForecastResult): string => {
  const weakestRole = forecast.roles.reduce(
    (current, role) => (role.effectiveHours < current.effectiveHours ? role : current),
    forecast.roles[0],
  )
  return weakestRole?.roleName ?? i18n.t("project:coreDashboard.capacityCopilot.unknownRoleName")
}

const getStrongestRoleName = (forecast: ICapacityForecastResult): string => {
  const strongestRole = forecast.roles.reduce(
    (current, role) => (role.effectiveHours > current.effectiveHours ? role : current),
    forecast.roles[0],
  )
  return strongestRole?.roleName ?? i18n.t("project:coreDashboard.capacityCopilot.unknownRoleName")
}

/**
 * Presentational card showing a project's weekly capacity forecast, gap badge, and bottleneck role.
 *
 * @param props - Project forecast snapshot.
 */
export function CapacityBoardForecastRow({ item }: ICapacityBoardForecastRowProps) {
  const { t } = useLocale()
  const { forecast, projectName, errorMessage } = item
  const isShortage = forecast ? forecast.percentGap > CAPACITY_PERCENT_WARNING_THRESHOLD : false
  const highlightRole = forecast
    ? isShortage
      ? getWeakestRoleName(forecast)
      : getStrongestRoleName(forecast)
    : ""

  return !forecast ? (
    <div className="rounded-xl border border-border bg-card p-4 text-sm">
      <div className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-bold text-foreground")}>{projectName}</div>
      <p className="mt-1 text-xs text-muted-foreground">{errorMessage}</p>
    </div>
  ) : (
    <div className="rounded-xl border border-border bg-card p-4 shadow-2xs hover:border-border/90 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-bold text-foreground")}>
            {projectName}
          </div>
          <p className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-1")}>
            {t("project:coreDashboard.capacityCopilot.rowSummary", {
              target: forecast.targetPercent,
              predicted: forecast.predictedPercent,
              gap: forecast.percentGap,
            })}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground font-medium">
            {getConfidenceLabel(forecast.confidenceLevel)}
          </p>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            isShortage
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-primary/30 bg-primary/10 text-primary",
          )}
        >
          {isShortage
            ? t("project:coreDashboard.capacityCopilot.shortageBadge")
            : t("project:coreDashboard.capacityCopilot.surplusBadge")}
        </Badge>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-3">
        <div className="rounded-lg bg-muted/50 p-2.5">
          <span className="block font-semibold text-foreground text-sm">
            {forecast.totalEffectiveHours}h
          </span>
          {t("project:coreDashboard.capacityCopilot.effectiveHoursLabel")}
        </div>
        <div className="rounded-lg bg-muted/50 p-2.5">
          <span className="block font-semibold text-foreground text-sm">
            {forecast.neededEffectiveHours}h
          </span>
          {t("project:coreDashboard.capacityCopilot.neededLabel")}
        </div>
        <div className="rounded-lg bg-muted/50 p-2.5">
          <span
            className="block font-semibold text-foreground text-sm truncate"
            title={highlightRole}
          >
            {highlightRole}
          </span>
          {isShortage
            ? t("project:coreDashboard.capacityCopilot.roleToAdd")
            : t("project:coreDashboard.capacityCopilot.roleSurplus")}
        </div>
      </div>
      {forecast.confidenceReasons.length > 0 && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-border/80 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
          <Info className="size-3.5 shrink-0 mt-0.5 text-primary" />
          <span>{forecast.confidenceReasons[0]}</span>
        </div>
      )}
    </div>
  )
}
