import { PageCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentPipelineStage } from "@/types/recruitment.types"

import { useMemo } from "react"

import { BarChart3 } from "lucide-react"

/** Pipeline stage decorated with the count of candidate applications currently in it. */
export interface IStageWithCount extends IRecruitmentPipelineStage {
  count: number
}

interface IDonutSegment {
  id: string
  color: string
  segmentPercent: number
  accumulatedOffset: number
}

function calculateDonutSegments(
  stageCounts: IStageWithCount[],
  totalAppsCount: number,
  circumference: number,
): IDonutSegment[] {
  let accumulated = 0
  const segments: IDonutSegment[] = []
  for (const stage of stageCounts) {
    const segmentPercent = (stage.count / totalAppsCount) * 100
    const accumulatedOffset = -(accumulated / 100) * circumference
    accumulated += segmentPercent
    segments.push({
      id: stage.id,
      color: stage.color || "hsl(var(--primary))",
      segmentPercent,
      accumulatedOffset,
    })
  }
  return segments
}

/** Props contract for `RequisitionPipelineDistributionCard`. */
export interface IRequisitionPipelineDistributionCardProps {
  stageCounts: IStageWithCount[]
  totalApplications: number
  circumference: number
}

/**
 * Pure presentational donut chart and stage legend summarizing candidate pipeline distribution.
 */
export function RequisitionPipelineDistributionCard({
  stageCounts,
  totalApplications,
  circumference,
}: IRequisitionPipelineDistributionCardProps) {
  const { t } = useLocale()
  const totalAppsCount = totalApplications || 1

  const donutSegments = useMemo(
    () => calculateDonutSegments(stageCounts, totalAppsCount, circumference),
    [stageCounts, totalAppsCount, circumference],
  )

  return (
    <PageCard className="col-span-12 flex flex-col items-center gap-8 overflow-hidden border border-border/60 bg-linear-to-br from-card to-card/50 p-6 transition-all hover:shadow-md md:flex-row lg:col-span-8 relative">
      <div className="absolute left-4 top-3 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <BarChart3 className="size-3.5 text-blue-500" />
        {t("recruitment:coreDashboard.requisitionDetail.overview.pipelineDistribution")}
      </div>

      <div className="relative mt-4 flex size-36 shrink-0 items-center justify-center md:mt-0">
        <svg className="size-32 -rotate-90 transform">
          {donutSegments.map((segment) => (
            <circle
              key={segment.id}
              cx="64"
              cy="64"
              r="50"
              style={{ stroke: segment.color }}
              className="transition-all duration-300 hover:opacity-80"
              strokeWidth="14"
              fill="transparent"
              strokeDasharray={`${(segment.segmentPercent / 100) * circumference} ${circumference}`}
              strokeDashoffset={segment.accumulatedOffset}
            />
          ))}
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-foreground">{totalApplications}</span>
          <span className="text-[10px] font-medium text-muted-foreground">
            {t("recruitment:coreDashboard.requisitionDetail.overview.candidates")}
          </span>
        </div>
      </div>

      <div className="mt-4 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 md:mt-0">
        {stageCounts.map((stage) => {
          const percent = totalAppsCount > 0 ? Math.round((stage.count / totalAppsCount) * 100) : 0
          return (
            <div
              key={stage.id}
              className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/10 p-2.5 transition-all duration-200 hover:bg-muted/20"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: stage.color || "currentColor" }}
                />
                <span className="truncate text-xs font-semibold text-muted-foreground">
                  {stage.name}
                </span>
              </div>
              <div className="ml-1 flex shrink-0 items-center gap-1">
                <span className="text-xs font-bold text-foreground">{stage.count}</span>
                <span className="text-[9px] font-medium text-muted-foreground">({percent}%)</span>
              </div>
            </div>
          )
        })}
      </div>
    </PageCard>
  )
}
