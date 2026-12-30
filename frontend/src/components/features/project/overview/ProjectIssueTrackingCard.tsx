import { PageCard } from "@/components/common"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TASK_TRACKERS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `ProjectIssueTrackingCard`. */
export interface IProjectIssueTrackingCardProps {
  totalTasksCount: number
  openTasksCount: number
  closedTasksCount: number
  trackerStats: Map<string, { open: number; closed: number; total: number }>
}

/**
 * Renders the tracker-grouped open/closed/total task breakdown table in the
 * project overview tab.
 *
 * @param props - Aggregated task counts and per-tracker stats map (`IProjectIssueTrackingCardProps`).
 */
export function ProjectIssueTrackingCard({
  totalTasksCount,
  openTasksCount,
  closedTasksCount,
  trackerStats,
}: IProjectIssueTrackingCardProps) {
  const { t } = useLocale()

  return (
    <PageCard className="p-6">
      <h3 className="font-bold text-base text-foreground mb-4 border-b border-border pb-2">
        {t("project:coreDashboard.overview.issueTrackingTitle")}
      </h3>
      <div className="relative overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent h-10">
              <TableHead className="font-semibold text-xs">
                {t("project:coreDashboard.overview.colTrackerType")}
              </TableHead>
              <TableHead className="font-semibold text-xs text-center w-24">
                {t("project:coreDashboard.overview.colOpen")}
              </TableHead>
              <TableHead className="font-semibold text-xs text-center w-24">
                {t("project:coreDashboard.overview.colClosed")}
              </TableHead>
              <TableHead className="font-semibold text-xs text-right w-24">
                {t("project:coreDashboard.overview.colTotal")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TASK_TRACKERS.map((tracker) => {
              const stat = trackerStats.get(tracker) || { open: 0, closed: 0, total: 0 }
              if (stat.total === 0) return null
              return (
                <TableRow key={tracker} className="h-12 hover:bg-muted/30">
                  <TableCell className="font-bold text-xs uppercase text-muted-foreground">
                    {tracker}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-xs text-blue-600 dark:text-blue-400">
                    {stat.open}
                  </TableCell>
                  <TableCell className="text-center font-semibold text-xs text-emerald-600 dark:text-emerald-400">
                    {stat.closed}
                  </TableCell>
                  <TableCell className="text-right font-bold text-xs">{stat.total}</TableCell>
                </TableRow>
              )
            })}
            {totalTasksCount === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-xs text-muted-foreground py-6">
                  {t("project:coreDashboard.overview.noTasksCreated")}
                </TableCell>
              </TableRow>
            )}
            {totalTasksCount > 0 && (
              <TableRow className="bg-muted/20 font-bold">
                <TableCell className="font-bold text-xs">
                  {t("project:coreDashboard.overview.totalRow")}
                </TableCell>
                <TableCell className="text-center text-xs text-blue-600 dark:text-blue-400">
                  {openTasksCount}
                </TableCell>
                <TableCell className="text-center text-xs text-emerald-600 dark:text-emerald-400">
                  {closedTasksCount}
                </TableCell>
                <TableCell className="text-right text-xs">{totalTasksCount}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </PageCard>
  )
}
