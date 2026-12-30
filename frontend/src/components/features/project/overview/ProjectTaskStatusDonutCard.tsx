import { PageCard } from "@/components/common"
import {
  type ISegmentWithOffset,
  PROJECT_DONUT_GEOMETRY,
} from "@/hooks/project/use-project-overview-tab"
import { useLocale } from "@/hooks/use-locale"

import { BarChart3 } from "lucide-react"

/** Props contract for `ProjectTaskStatusDonutCard`. */
export interface IProjectTaskStatusDonutCardProps {
  totalTasksCount: number
  segments: ISegmentWithOffset[]
}

/**
 * Renders the multi-segment task status donut chart alongside its legend breakdown.
 *
 * @param props - Total task count and precomputed status arc segments (`IProjectTaskStatusDonutCardProps`).
 */
export function ProjectTaskStatusDonutCard({
  totalTasksCount,
  segments,
}: IProjectTaskStatusDonutCardProps) {
  const { t } = useLocale()
  const { RADIUS, STROKE_WIDTH, CIRCUMFERENCE } = PROJECT_DONUT_GEOMETRY

  return (
    <PageCard className="p-6 col-span-1 lg:col-span-2 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden bg-linear-to-br from-card to-card/50">
      <div className="absolute top-3 left-4 flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
        <BarChart3 className="size-3.5 text-blue-500" />
        {t("project:coreDashboard.overview.taskStatusTitle")}
      </div>

      <div className="relative flex items-center justify-center size-36 mt-4 md:mt-0 shrink-0">
        {totalTasksCount === 0 ? (
          <div className="flex flex-col items-center justify-center text-center">
            <svg className="size-32">
              <circle
                cx="64"
                cy="64"
                r={RADIUS}
                className="stroke-muted/20"
                strokeWidth="12"
                fill="transparent"
              />
            </svg>
            <div className="absolute text-[10px] text-muted-foreground font-medium">
              {t("project:coreDashboard.overview.noData")}
            </div>
          </div>
        ) : (
          <>
            <svg className="size-32 transform -rotate-90">
              {segments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="64"
                  cy="64"
                  r={RADIUS}
                  className={`${seg.color} transition-all duration-300 hover:opacity-85`}
                  strokeWidth={STROKE_WIDTH}
                  fill="transparent"
                  strokeDasharray={`${(seg.segmentPercent / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                  strokeDashoffset={seg.accumulatedOffset}
                />
              ))}
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-foreground">{totalTasksCount}</span>
              <span className="text-[10px] text-muted-foreground font-medium">
                {t("project:coreDashboard.overview.tasksUnit")}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="w-full grid grid-cols-2 gap-3 mt-4 md:mt-0">
        {segments.length === 0 ? (
          <div className="col-span-2 text-xs text-muted-foreground italic text-center py-4">
            {t("project:coreDashboard.overview.noStatusStats")}
          </div>
        ) : (
          segments.map((seg) => (
            <div
              key={seg.label}
              className="flex items-center justify-between p-2 rounded-xl border border-border/40 bg-muted/10 hover:bg-muted/20 transition-all duration-200"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className={`size-2.5 rounded-full ${seg.bg} shrink-0`} />
                <span className="text-xs font-semibold text-muted-foreground truncate">
                  {seg.label}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span className="text-xs font-bold text-foreground">{seg.value}</span>
                <span className="text-[9px] text-muted-foreground font-medium">
                  ({seg.percent}%)
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </PageCard>
  )
}
