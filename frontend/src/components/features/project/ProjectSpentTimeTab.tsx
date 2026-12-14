import { PageCard, StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SPENT_TIME_STATUS, getSpentTimeStatusLabel } from "@/config/entities/project.config"
import {
  SPENT_TIME_UI,
  formatBulkApproveLabel,
  getSpentTimeStatusPillVariant,
} from "@/config/rules/spent-time.config"
import { useProjectSpentTimeTab } from "@/hooks/project/use-project-spent-time-tab"
import type { ISpentTime } from "@/types/spent-time.types"

import { Check, Clock, ExternalLink, X } from "lucide-react"
import { Link } from "react-router-dom"

/** Props for the project spent-time approval tab. */
export interface IProjectSpentTimeTabProps {
  projectId: string
  spentTimes: ISpentTime[] | undefined
  isLoading: boolean
  isLeader: boolean
}

/**
 * Renders the project-level Spent Time approval queue. UI only; filtering and mutations live in `useProjectSpentTimeTab`.
 *
 * @param props - Project ID, spent-time list, loading flag, and leader status.
 */
export function ProjectSpentTimeTab({
  projectId,
  spentTimes,
  isLoading,
  isLeader,
}: IProjectSpentTimeTabProps) {
  const {
    statusFilter,
    setStatusFilter,
    canApprove,
    filteredLogs,
    pendingIds,
    filterOptions,
    isApproving,
    isRejecting,
    isBulkApproving,
    handleApprove,
    handleReject,
    handleBulkApprove,
  } = useProjectSpentTimeTab({ projectId, spentTimes, isLeader })

  return (
    <PageCard className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-4">
        <h3 className="font-bold text-base text-foreground flex items-center gap-1.5">
          <Clock className="size-4 text-muted-foreground" />
          {SPENT_TIME_UI.TAB_TITLE}
        </h3>

        {canApprove && pendingIds.length > 0 && (
          <Button
            size="sm"
            className="rounded-full h-9"
            disabled={isBulkApproving}
            onClick={handleBulkApprove}
          >
            {formatBulkApproveLabel(pendingIds.length)}
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {filterOptions.map((opt) => (
          <Button
            key={opt.value}
            type="button"
            size="sm"
            variant={statusFilter === opt.value ? "default" : "outline"}
            className="rounded-full h-8 text-xs"
            onClick={() => setStatusFilter(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ) : filteredLogs.length === 0 ? (
        <p className="text-sm text-muted-foreground italic py-8 text-center">
          {SPENT_TIME_UI.EMPTY_PROJECT_LIST}
        </p>
      ) : (
        <div className="relative overflow-auto max-h-[calc(100vh-280px)] rounded-lg border border-border">
          <Table>
            <TableHeader className="sticky top-0 z-20 bg-background shadow-xs">
              <TableRow className="hover:bg-transparent h-10">
                <TableHead className="sticky left-0 z-30 bg-background font-semibold text-xs min-w-36">
                  {SPENT_TIME_UI.TABLE_EMPLOYEE}
                </TableHead>
                <TableHead className="font-semibold text-xs">{SPENT_TIME_UI.TABLE_TASK}</TableHead>
                <TableHead className="font-semibold text-xs">{SPENT_TIME_UI.TABLE_DATE}</TableHead>
                <TableHead className="font-semibold text-xs text-center">
                  {SPENT_TIME_UI.TABLE_HOURS}
                </TableHead>
                <TableHead className="font-semibold text-xs">
                  {SPENT_TIME_UI.TABLE_STATUS}
                </TableHead>
                {canApprove && (
                  <TableHead className="font-semibold text-xs text-right">
                    {SPENT_TIME_UI.TABLE_ACTIONS}
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((st) => {
                const isPending = st.status === SPENT_TIME_STATUS.PENDING
                return (
                  <TableRow key={st.id} className="h-12 hover:bg-muted/30">
                    <TableCell className="sticky left-0 z-10 bg-background text-xs font-semibold">
                      {st.employee?.fullName ?? SPENT_TIME_UI.EMPTY_CELL}
                    </TableCell>
                    <TableCell className="text-xs max-w-[200px] truncate">
                      <Link
                        to={`/project/tasks/${st.taskId}`}
                        className="text-primary hover:underline inline-flex items-center gap-1"
                      >
                        {st.task?.title ?? st.taskId}
                        <ExternalLink className="size-3 shrink-0" />
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(st.date).toLocaleDateString("vi-VN")}
                    </TableCell>
                    <TableCell className="text-xs text-center font-bold">{st.hours}</TableCell>
                    <TableCell>
                      <StatusPill
                        variant={getSpentTimeStatusPillVariant(st.status)}
                        label={getSpentTimeStatusLabel(st.status)}
                        className="text-[9px] px-2 py-0"
                      />
                    </TableCell>
                    {canApprove && (
                      <TableCell className="text-right">
                        {isPending ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              className="text-primary hover:bg-primary/10 rounded-full size-7"
                              title={SPENT_TIME_UI.APPROVE_ACTION_TITLE}
                              disabled={isApproving}
                              onClick={() => handleApprove(st.id)}
                            >
                              <Check className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              className="text-destructive hover:bg-destructive/10 rounded-full size-7"
                              title={SPENT_TIME_UI.REJECT_ACTION_TITLE}
                              disabled={isRejecting}
                              onClick={() => handleReject(st.id)}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">
                            {SPENT_TIME_UI.EMPTY_CELL}
                          </span>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </PageCard>
  )
}
