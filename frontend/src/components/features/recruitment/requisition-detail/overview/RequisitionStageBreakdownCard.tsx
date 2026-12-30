import { PageCard } from "@/components/common"
import { StatusPill } from "@/components/common/StatusPill"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TABLE_COL_WIDTH } from "@/config/table-columns.config"
import { useLocale } from "@/hooks/use-locale"

import type { IStageWithCount } from "./RequisitionPipelineDistributionCard"

/** Props contract for `RequisitionStageBreakdownCard`. */
export interface IRequisitionStageBreakdownCardProps {
  stageCounts: IStageWithCount[]
  totalApplications: number
}

/**
 * Pure presentational table displaying candidate volume, share percentage, and completion
 * state for each pipeline stage of a job requisition.
 */
export function RequisitionStageBreakdownCard({
  stageCounts,
  totalApplications,
}: IRequisitionStageBreakdownCardProps) {
  const { t } = useLocale()
  const totalApps = totalApplications || 1

  return (
    <PageCard className="border border-border/60 p-6">
      <h3 className="mb-4 border-b border-border pb-2 text-base font-bold text-foreground">
        {t("recruitment:coreDashboard.requisitionDetail.overview.stageBreakdownTitle")}
      </h3>
      <div className="relative overflow-x-auto rounded-xl border border-border/60">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="h-10">
              <TableHead className="text-xs font-semibold uppercase text-muted-foreground">
                {t("recruitment:coreDashboard.requisitionDetail.overview.stageNameCol")}
              </TableHead>
              <TableHead
                className="text-center text-xs font-semibold uppercase text-muted-foreground"
                style={{ width: `${TABLE_COL_WIDTH.PRIORITY}px` }}
              >
                {t("recruitment:coreDashboard.requisitionDetail.overview.candidatesCol")}
              </TableHead>
              <TableHead
                className="text-center text-xs font-semibold uppercase text-muted-foreground"
                style={{ width: `${TABLE_COL_WIDTH.TIME}px` }}
              >
                {t("recruitment:coreDashboard.requisitionDetail.overview.ratioCol")}
              </TableHead>
              <TableHead
                className="text-right text-xs font-semibold uppercase text-muted-foreground"
                style={{ width: `${TABLE_COL_WIDTH.STATUS}px` }}
              >
                {t("recruitment:coreDashboard.requisitionDetail.overview.statusCol")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stageCounts.map((stage) => {
              const percent = Math.round((stage.count / totalApps) * 100)
              return (
                <TableRow key={stage.id} className="h-12 hover:bg-muted/30">
                  <TableCell className="flex items-center gap-2 py-3 text-xs font-bold text-foreground">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: stage.color || "currentColor" }}
                    />
                    {stage.name}
                  </TableCell>
                  <TableCell className="text-center text-xs font-bold text-foreground">
                    {stage.count}
                  </TableCell>
                  <TableCell className="text-center text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <span className="w-8 font-mono">{percent}%</span>
                      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: stage.color || "currentColor",
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <StatusPill
                      label={
                        stage.isCompleted
                          ? t("recruitment:coreDashboard.requisitionDetail.overview.stageCompleted")
                          : t(
                              "recruitment:coreDashboard.requisitionDetail.overview.stageInProgress",
                            )
                      }
                      variant={stage.isCompleted ? "success" : "info"}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </PageCard>
  )
}
