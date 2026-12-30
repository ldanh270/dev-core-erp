import { type IDataTableColumn, StatusPill } from "@/components/common"
import { getInterviewRoundStatusLabel } from "@/config/entities/recruitment.config"
import type { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"
import { formatDateTime } from "@/utils/formatters"

/** Flattened table row pairing a candidate application with one interview round. */
export interface IRequisitionInterviewRow {
  application: IKanbanApplication
  interview: NonNullable<IKanbanApplication["interviewRounds"]>[number]
}

/**
 * Builds localized `DataTablePage` column definitions for requisition interview schedules.
 *
 * @param t - Translation helper from `useLocale`.
 * @returns Ordered column array rendering candidate, round metadata, schedule time, and status pill.
 */
export function buildRequisitionInterviewColumns(
  t: ReturnType<typeof useLocale>["t"],
): IDataTableColumn<IRequisitionInterviewRow>[] {
  return [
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
  ]
}
