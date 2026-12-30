import { DataTablePage } from "@/components/common"
import { ScheduleInterviewDialog } from "@/components/features/recruitment/ScheduleInterviewDialog"
import type { IRequisitionInterviewRow } from "@/components/features/recruitment/requisition-workspace/requisition-interviews-columns"
import { Button } from "@/components/ui/button"
import { useRequisitionInterviewsTab } from "@/hooks/recruitment/use-requisition-interviews-tab"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { Plus } from "lucide-react"

/** Props contract for `RequisitionInterviewsTab`. */
export interface IRequisitionInterviewsTabProps {
  applications: IKanbanApplication[]
  canSchedule: boolean
  onCreated: () => void
}

/**
 * Renders the requisition-scoped interview schedules table and schedule dialog trigger.
 * UI only; row flattening, columns, and dialog state live in `useRequisitionInterviewsTab`.
 *
 * @param props - Requisition applications, RBAC schedule flag, and refresh callback (`IRequisitionInterviewsTabProps`).
 */
export function RequisitionInterviewsTab({
  applications,
  canSchedule,
  onCreated,
}: IRequisitionInterviewsTabProps) {
  const { t, interviews, columns, isScheduleOpen, setIsScheduleOpen } =
    useRequisitionInterviewsTab(applications)

  return (
    <>
      <DataTablePage<IRequisitionInterviewRow>
        variant="card"
        title={t("recruitment:coreDashboard.requisitionDetail.interviews.title")}
        description={t("recruitment:coreDashboard.requisitionDetail.interviews.description")}
        headerActions={
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">
              {t("recruitment:coreDashboard.workspaceHeader.itemsCount", {
                count: interviews.length,
              })}
            </span>
            {canSchedule && (
              <Button
                className="rounded-full"
                onClick={() => {
                  setIsScheduleOpen(true)
                }}
              >
                <Plus className="mr-2 size-4" />
                {t("recruitment:coreDashboard.requisitionDetail.interviews.scheduleButton")}
              </Button>
            )}
          </div>
        }
        columns={columns}
        data={interviews}
        keyExtractor={({ interview }) => interview.id}
        emptyState={{
          title: t("recruitment:coreDashboard.requisitionDetail.interviews.empty"),
        }}
      />
      <ScheduleInterviewDialog
        applications={applications}
        open={isScheduleOpen}
        onOpenChange={setIsScheduleOpen}
        onCreated={onCreated}
      />
    </>
  )
}
