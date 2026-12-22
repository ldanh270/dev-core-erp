import { DataTablePage, type IDataTableColumn, StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { getInterviewRoundStatusLabel } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"
import { formatDateTime } from "@/utils/formatters"

import { useMemo, useState } from "react"

import { Plus } from "lucide-react"

import { ScheduleInterviewDialog } from "../ScheduleInterviewDialog"

interface IRequisitionInterviewRow {
  application: IKanbanApplication
  interview: NonNullable<IKanbanApplication["interviewRounds"]>[number]
}

interface IRequisitionInterviewsTabProps {
  applications: IKanbanApplication[]
  canSchedule: boolean
  onCreated: () => void
}

/**
 * Tab presenting aggregated interview schedules for all candidates
 * under the current job requisition, powered by DataTablePage.
 */
export function RequisitionInterviewsTab({
  applications,
  canSchedule,
  onCreated,
}: IRequisitionInterviewsTabProps) {
  const { t } = useLocale()
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)

  const interviews = useMemo<IRequisitionInterviewRow[]>(
    () =>
      applications.flatMap((application) =>
        (application.interviewRounds ?? []).map((interview) => ({ application, interview })),
      ),
    [applications],
  )

  const columns = useMemo<IDataTableColumn<IRequisitionInterviewRow>[]>(
    () => [
      {
        id: "candidate",
        header: t("recruitment:coreDashboard.requisitionDetail.interviews.candidateCol"),
        cell: ({ application }) => (
          <div>
            <p className="font-medium">{application.candidate.fullName}</p>
            <p className="text-xs text-muted-foreground">{application.candidate.email}</p>
          </div>
        ),
      },
      {
        id: "round",
        header: t("recruitment:coreDashboard.requisitionDetail.interviews.roundCol"),
        cell: ({ interview }) => (
          <div>
            <p className="font-medium">{interview.title}</p>
            <p className="text-xs text-muted-foreground">
              {t("recruitment:coreDashboard.requisitionDetail.interviews.roundMeta", {
                round: interview.roundNumber,
                minutes: interview.durationMinutes,
              })}
            </p>
          </div>
        ),
      },
      {
        id: "time",
        header: t("recruitment:coreDashboard.requisitionDetail.interviews.timeCol"),
        className: "text-muted-foreground",
        cell: ({ interview }) => formatDateTime(interview.scheduledAt),
      },
      {
        id: "status",
        header: t("recruitment:coreDashboard.requisitionDetail.interviews.statusCol"),
        cell: ({ interview }) => (
          <StatusPill label={getInterviewRoundStatusLabel(interview.status)} variant="info" />
        ),
      },
    ],
    [t],
  )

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
